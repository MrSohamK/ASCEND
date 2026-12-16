import { z } from 'zod'
import type { DB } from './db'
import { staff, creator, viewer, type Item } from './read'
export class Problem extends Error {}
export function check(value: unknown, message = 'Action not allowed'): asserts value {
  if (!value) throw new Problem(message)
}
const line = z.string().trim().min(1).max(110),
  body = z.string().trim().min(1).max(3000),
  optional = z.string().trim().max(300).default('')
const key = z.coerce.number().int().positive(),
  url = z.union([z.url({ protocol: /^https$/ }), z.literal('')]).default('')
const listing = z.object({
  id: key.optional(),
  kind: z.enum(['Session', 'Workshop', 'Challenge', 'Course', 'Opportunity']),
  title: line,
  body,
  category: key,
  price: z.coerce.number().int().min(0).max(100000),
  duration: key.max(180),
  link: url,
  curriculum: z.string().max(12000).default(''),
})
export function mutate(db: DB, user: number, action: string, payload: unknown, session = '') {
  const me = viewer(db, user)
  check(me, 'Sign in again')
  const { one, run } = db
  const mod = staff(me.role),
    admin = me.role === 'admin',
    host = creator(me.role)
  const input = z.record(z.string(), z.unknown()).parse(payload)
  const id = () => key.parse(input.id)
  const audit = (state: string, target = id()) =>
    run(
      'INSERT INTO audit(actor,action,target,state,created) VALUES(?,?,?,?,?)',
      user,
      action,
      target,
      state,
      Date.now(),
    )
  const setting = (name: string) =>
    one<{ value: number }>('SELECT value FROM settings WHERE name=?', name)?.value ?? 0
  const fee = (amount: number) => Math.round((amount * setting('Commission')) / 100)
  const item = (n: number) =>
    one<Item>(
      "SELECT l.* FROM items l JOIN users u ON u.id=owner WHERE l.id=? AND l.status='Approved' AND u.status!='Suspended'",
      n,
    )
  const space = (n: number) =>
    check(
      setting('Community') && one('SELECT 1 FROM categories WHERE id=? AND enabled=1', n),
      'Space unavailable',
    )
  // Table and column names come exclusively from constants below.
  const toggle = (table: string, fields: string[], values: (string | number)[]) => {
    const cols = ['user', ...fields],
      args = [user, ...values]
    const removed = db.sql
      .prepare('DELETE FROM ' + table + ' WHERE ' + cols.map((c) => c + '=?').join(' AND '))
      .run(...args)
    if (!removed.changes)
      run(
        'INSERT INTO ' + table + '(' + cols.join(',') + ') VALUES(' + args.map(() => '?').join(',') + ')',
        ...args,
      )
  }
  const post = (n: number) => {
    const p = one<{ category: number }>('SELECT category FROM posts WHERE id=? AND hidden=0', n)
    check(p)
    space(p.category)
  }
  switch (action) {
    case 'profile': {
      const p = z
        .object({
          name: line,
          location: optional,
          background: optional,
          needs: optional,
          contribution: optional,
          interests: z.array(key).max(50),
          goal: optional,
        })
        .parse(input)
      run(
        'UPDATE profiles SET name=?,background=?,contribution=? WHERE id=?',
        p.name,
        p.background,
        p.contribution,
        user,
      )
      run('UPDATE users SET location=?,needs=?,ready=1 WHERE id=?', p.location, p.needs, user)
      run('DELETE FROM interests WHERE user=?', user)
      for (const c of new Set(p.interests)) run('INSERT INTO interests VALUES(?,?)', user, c)
      if (p.goal) run('INSERT INTO goals(user,title) VALUES(?,?)', user, line.parse(p.goal))
      return
    }
    case 'goal': {
      if (!input.id) return run('INSERT INTO goals(user,title) VALUES(?,?)', user, line.parse(input.title))
      check(one('SELECT 1 FROM goals WHERE id=? AND user=?', id(), user))
      if (input.remove === true) return run('DELETE FROM goals WHERE id=?', id())
      if (input.title !== undefined)
        return run('UPDATE goals SET title=? WHERE id=?', line.parse(input.title), id())
      return run('UPDATE goals SET done=1-done WHERE id=?', id())
    }
    case 'join':
      space(id())
      return toggle('memberships', ['category'], [id()])
    case 'post': {
      const p = z
        .object({
          category: key,
          title: line,
          body,
          anonymous: z.boolean().default(false),
          challenge: key.optional(),
        })
        .parse(input)
      space(p.category)
      if (p.challenge) {
        const challenge = item(p.challenge)
        check(
          challenge?.kind === 'Challenge' &&
            challenge.category === p.category &&
            one('SELECT 1 FROM enrolments WHERE user=? AND item=?', user, p.challenge),
        )
      }
      const n = run(
        'INSERT INTO posts(category,title,body,challenge,created) VALUES(?,?,?,?,?)',
        p.category,
        p.title,
        p.body,
        p.challenge ?? null,
        Date.now(),
      )
      run(
        'INSERT INTO authors VALUES(?,?,?,?)',
        n,
        user,
        Number(p.anonymous),
        p.anonymous && !me.custom ? session : null,
      )
      return n
    }
    case 'editPost':
    case 'removePost': {
      check(
        one(
          'SELECT 1 FROM authors WHERE user=? AND post=? AND (session IS NULL OR session=?)',
          user,
          id(),
          session,
        ),
      )
      if (action === 'removePost') return run('DELETE FROM posts WHERE id=?', id())
      post(id())
      return run(
        'UPDATE posts SET title=?,body=? WHERE id=?',
        line.parse(input.title),
        body.parse(input.body),
        id(),
      )
    }
    case 'comment': {
      post(id())
      const parent = key.optional().parse(input.parent)
      if (parent) check(one('SELECT 1 FROM comments WHERE id=? AND post=? AND hidden=0', parent, id()))
      const n = run(
        'INSERT INTO comments(post,parent,body,created) VALUES(?,?,?,?)',
        id(),
        parent ?? null,
        body.parse(input.body),
        Date.now(),
      )
      run('INSERT INTO comment_authors VALUES(?,?,?)', n, user, Number(input.anonymous === true))
      return
    }
    case 'reaction':
      post(id())
      return toggle(
        'reactions',
        ['post', 'kind'],
        [id(), z.enum(['Helpful', 'I Relate', 'Here for You']).parse(input.kind)],
      )
    case 'save':
    case 'report': {
      const t = z.enum(['post', 'comment', 'expert', 'item']).parse(input.kind)
      if (t === 'post') post(id())
      if (t === 'comment') {
        const c = one<{ post: number }>('SELECT post FROM comments WHERE id=? AND hidden=0', id())
        check(c)
        post(c.post)
      }
      if (t === 'expert') check(one('SELECT 1 FROM experts WHERE id=?', id()))
      if (t === 'item') check(item(id()))
      if (action === 'report')
        return run(
          'INSERT INTO reports(reporter,kind,target,reason) VALUES(?,?,?,?)',
          user,
          t,
          id(),
          body.parse(input.reason),
        )
      return toggle('saved', ['kind', 'target'], [t, id()])
    }
    case 'book': {
      check(setting('Bookings'))
      const slot = one<{ item: number; starts: number }>('SELECT * FROM slots WHERE id=?', id())
      check(slot && slot.starts > Date.now(), 'This time has passed')
      const l = item(slot.item)
      check(l && ['Session', 'Workshop'].includes(l.kind) && l.owner !== user)
      const taken = one<{ n: number }>(
        "SELECT count(*) n FROM bookings WHERE slot=? AND status!='Cancelled'",
        id(),
      )!.n
      check(taken < (l.kind === 'Workshop' ? 12 : 1), 'Slot already booked. Choose a different time.')
      check(
        !one(
          "SELECT 1 FROM bookings b JOIN slots s ON b.slot=s.id JOIN items l ON s.item=l.id WHERE b.user=? AND b.status='Confirmed' AND s.starts<? AND s.starts+l.duration*60000>?",
          user,
          slot.starts + l.duration * 60000,
          slot.starts,
        ),
        'Your bookings overlap',
      )
      return run(
        'INSERT INTO bookings(user,slot,amount,fee) VALUES(?,?,?,?)',
        user,
        id(),
        l.price,
        fee(l.price),
      )
    }
    case 'cancel':
    case 'complete': {
      const b = one<{ owner: number; user: number; ends: number }>(
        "SELECT l.owner,b.user,s.starts+l.duration*60000 ends FROM bookings b JOIN slots s ON b.slot=s.id JOIN items l ON l.id=s.item WHERE b.id=? AND b.status='Confirmed'",
        id(),
      )
      check(b && (b.owner === user || b.user === user))
      if (action === 'complete')
        check(host && b.owner === user && b.ends <= Date.now(), 'Session has not ended')
      return run(
        'UPDATE bookings SET status=? WHERE id=?',
        action === 'cancel' ? 'Cancelled' : 'Completed',
        id(),
      )
    }
    case 'review': {
      check(one("SELECT 1 FROM bookings WHERE user=? AND id=? AND status='Completed'", user, id()))
      return run(
        'INSERT INTO reviews VALUES(?,?,?)',
        id(),
        key.max(5).parse(input.stars),
        body.parse(input.body),
      )
    }
    case 'enrol': {
      const l = item(id())
      check(l && ['Course', 'Challenge'].includes(l.kind) && l.owner !== user)
      return run('INSERT INTO enrolments VALUES(?,?,?,?)', user, l.id, l.price, fee(l.price))
    }
    case 'progress': {
      const l = item(key.parse(input.item))
      check(
        l &&
          ['Course', 'Challenge'].includes(l.kind) &&
          one('SELECT 1 FROM enrolments WHERE user=? AND item=?', user, l.id),
      )
      check(one('SELECT 1 FROM steps a JOIN modules m ON a.module=m.id WHERE a.id=? AND item=?', id(), l.id))
      return toggle('progress', ['step'], [id()])
    }
    case 'apply': {
      check(me.role === 'member')
      const kind = z.enum(['creator', 'professional']).parse(input.kind)
      check(!one("SELECT 1 FROM applications WHERE user=? AND status!='Rejected'", user))
      run(
        'INSERT OR REPLACE INTO applications(user,kind,pitch) VALUES(?,?,?)',
        user,
        kind,
        body.parse(input.pitch),
      )
      run('DELETE FROM credentials WHERE user=?', user)
      if (kind === 'professional') run("INSERT INTO credentials(user,status) VALUES(?,'Pending')", user)
      return
    }
    case 'application': {
      check(admin && id() !== user)
      const app = one<{ kind: string }>(
        "SELECT kind FROM applications WHERE user=? AND status='Pending'",
        id(),
      )
      check(app)
      const approved = z.boolean().parse(input.approve)
      const status = approved ? 'Approved' : 'Rejected'
      if (app.kind === 'professional') {
        if (approved) check(input.reviewed === true, 'A separate credential review is required')
        run(
          'UPDATE credentials SET status=?,reviewer=? WHERE user=?',
          approved ? 'Demo reviewed' : status,
          user,
          id(),
        )
      }
      run('UPDATE applications SET status=? WHERE user=?', status, id())
      if (approved) {
        run('UPDATE users SET role=? WHERE id=?', app.kind, id())
        run(
          "INSERT INTO experts VALUES(?,COALESCE((SELECT min(category) FROM interests WHERE user=?),10),'New contributor','Community','Profile coming soon')",
          id(),
          id(),
        )
      }
      audit(status)
      return
    }
    case 'expert': {
      check(host)
      const e = z.object({ category: key, title: line, tags: line, experience: body }).parse(input)
      return run(
        'UPDATE experts SET category=?,title=?,tags=?,experience=? WHERE id=?',
        e.category,
        e.title,
        e.tags,
        e.experience,
        user,
      )
    }
    case 'listing': {
      check(host)
      const l = listing.parse(input)
      if (l.kind === 'Opportunity')
        check(l.link && l.price === 0, 'Enter an HTTPS application link and zero price')
      const values = [l.category, l.title, l.body, l.price, l.duration, l.link]
      let n = l.id
      if (n) {
        check(
          one(
            "SELECT 1 FROM items WHERE id=? AND owner=? AND kind=? AND status IN ('Draft','Rejected','Approved')",
            n,
            user,
            l.kind,
          ),
        )
        check(
          !one('SELECT 1 FROM enrolments WHERE item=?', n),
          'Enrolled content is locked. Create a new version instead.',
        )
        check(
          !one('SELECT 1 FROM slots WHERE item=?', n) ||
            one('SELECT 1 FROM items WHERE id=? AND duration=?', n, l.duration),
          'Keep the existing duration for scheduled listings.',
        )
        run(
          "UPDATE items SET status='Draft',category=?,title=?,body=?,price=?,duration=?,link=? WHERE id=?",
          ...values,
          n,
        )
        run('DELETE FROM modules WHERE item=?', n)
      } else
        n = run(
          'INSERT INTO items(category,title,body,price,duration,link,owner,kind) VALUES(?,?,?,?,?,?,?,?)',
          ...values,
          user,
          l.kind,
        )
      const rows = l.curriculum.trim().split('\n')
      if (l.kind === 'Course') {
        check(rows.length <= 50)
        const modules = new Map<string, number>()
        for (const [index, row] of rows.entries()) {
          const [section, title, text, video] = row.split('|').map((x) => x.trim())
          if (!modules.has(section))
            modules.set(section, run('INSERT INTO modules(item,title) VALUES(?,?)', n, line.parse(section)))
          run(
            'INSERT INTO steps(module,title,body,video,sample) VALUES(?,?,?,?,?)',
            modules.get(section)!,
            line.parse(title),
            body.parse(text),
            url.parse(video),
            Number(index === 0),
          )
        }
      }
      if (l.kind === 'Challenge') {
        const m = run("INSERT INTO modules(item,title) VALUES(?,'Daily practice')", n)
        for (let d = 1; d <= l.duration; d++)
          run(
            'INSERT INTO steps(module,title,body) VALUES(?,?,?)',
            m,
            'Day ' + d,
            body.parse(rows[(d - 1) % rows.length]),
          )
      }
      return n
    }
    case 'submit':
    case 'decision': {
      const l = one<Item>('SELECT * FROM items WHERE id=?', id())
      check(l)
      if (action === 'submit') {
        check(host && l.owner === user && l.status === 'Draft')
        return run("UPDATE items SET status='Pending' WHERE id=?", id())
      }
      check(admin && l.status === 'Pending')
      const status = z.boolean().parse(input.approve) ? 'Approved' : 'Rejected'
      run('UPDATE items SET status=? WHERE id=?', status, id())
      audit(status)
      return
    }
    case 'slot': {
      const l = item(id())
      check(host && l?.owner === user && ['Session', 'Workshop'].includes(l.kind))
      const starts = key.max(8640000000000000).parse(input.starts)
      check(starts > Date.now(), 'Pick a future time')
      check(
        !one(
          'SELECT 1 FROM slots s JOIN items l ON l.id=s.item WHERE owner=? AND starts<? AND starts+l.duration*60000>?',
          user,
          starts + l.duration * 60000,
          starts,
        ),
        'Another slot overlaps',
      )
      return run('INSERT INTO slots(item,starts) VALUES(?,?)', id(), starts)
    }
    case 'removeSlot': {
      check(
        host && one('SELECT 1 FROM slots s JOIN items l ON s.item=l.id WHERE s.id=? AND owner=?', id(), user),
      )
      check(!one('SELECT 1 FROM bookings WHERE slot=?', id()), 'Slots with booking history are locked')
      return run('DELETE FROM slots WHERE id=?', id())
    }
    case 'moderate': {
      check(mod)
      const r = one<{ kind: string; target: number }>('SELECT kind,target FROM reports WHERE id=?', id())
      check(r)
      const status = z.enum(['Pending', 'Under Review', 'Resolved', 'Escalated']).parse(input.status)
      if (input.hide === true) {
        if (r.kind === 'item') {
          check(admin)
          run("UPDATE items SET status='Removed' WHERE id=?", r.target)
        } else {
          check(['comment', 'post'].includes(r.kind))
          run('UPDATE ' + (r.kind === 'post' ? 'posts' : 'comments') + ' SET hidden=1 WHERE id=?', r.target)
        }
      }
      run('UPDATE reports SET status=? WHERE id=?', status, id())
      audit(status + (input.hide ? ' · hidden' : ''))
      return
    }
    case 'account': {
      check(admin && id() !== user && one("SELECT 1 FROM users WHERE id=? AND role!='admin'", id()))
      const state = z.enum(['Active', 'Warned', 'Suspended']).parse(input.status)
      run('UPDATE users SET status=? WHERE id=?', state, id())
      if (state === 'Suspended') run('DELETE FROM sessions WHERE user=?', id())
      audit(state)
      return
    }
    case 'category': {
      check(admin)
      const n = run('INSERT INTO categories(name) VALUES(?)', line.parse(input.name))
      const tags = line.parse(input.tags)
      run('INSERT INTO communities VALUES(?,?)', n, tags)
      for (const tag of tags.split(',')) run('INSERT INTO subcategories VALUES(?,?)', n, line.parse(tag))
      audit('Added', n)
      return
    }
    case 'space':
      check(admin)
      run('UPDATE categories SET enabled=1-enabled WHERE id=?', id())
      audit('Toggled')
      return
    case 'setting': {
      check(admin)
      const name = z.enum(['Community', 'Bookings', 'AI Hub', 'Commission']).parse(input.name)
      const value = name === 'Commission' ? key.min(5).max(20).parse(input.value) : 1 - setting(name)
      run('UPDATE settings SET value=? WHERE name=?', value, name)
      audit(name, value)
      return
    }
    case 'deleteAccount': {
      check(me.custom && input.confirm === 'DELETE')
      run('DELETE FROM posts WHERE id IN (SELECT post FROM authors WHERE user=?)', user)
      run('DELETE FROM comments WHERE id IN (SELECT comment FROM comment_authors WHERE user=?)', user)
      run('DELETE FROM users WHERE id=?', user)
      return
    }
    default:
      throw new Problem('Unknown action')
  }
}

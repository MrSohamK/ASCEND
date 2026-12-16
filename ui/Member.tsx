import { useState } from 'react'
import { ArrowRight, Plus, Pencil, Trash2, Sparkles } from 'lucide-react'
import { staff, creator } from '@/lib/read'
import { useApp, Empty, Heading, Form, Field, Avatar, TopicIcon, Modal, when, money } from './core'
import { Mentor, Cards } from './Market'
import { Categories } from './Landing'
import { Thread, Join } from './Community'

function Apply() {
  const { run, d } = useApp(),
    a = d.applications.find((a) => a.user === d.me!.id)
  if (d.hosted || d.me?.role !== 'member') return null
  return (
    <section className="card stack">
      <h2>Become a founding creator</h2>
      {a && (
        <p>
          Application · {a.kind} · {a.status}
        </p>
      )}
      {(!a || a.status === 'Rejected') && (
        <Form button="Submit application" submit={(f) => run('apply', f, 'Application sent for review')}>
          <label>
            Contributor type
            <select name="kind">
              <option value="creator">Creator or mentor</option>
              <option value="professional">Professional educator · separate review</option>
            </select>
          </label>
          <Field multi label="What would you like to teach?" name="pitch" />
          <small>
            Use fictional details. Never submit identification or real credentials. No clinical services.
          </small>
        </Form>
      )}
    </section>
  )
}
export function Profile() {
  const { d, id, route, go, run } = useApp(),
    me = d.me!,
    onboard = route === 'onboard' || !me.ready
  const [remove, set] = useState(false)
  return (
    <>
      <div className="between">
        <h1>{onboard ? 'Make ASCEND yours' : 'Your profile'}</h1>
        <button
          onClick={async () => {
            if (await run('logout')) go('home')
          }}
        >
          {d.hosted ? 'End demo' : 'Sign out'}
        </button>
      </div>
      {id === 1 && !onboard && <Apply />}
      <section className="card stack">
        <div className="row">
          <Avatar person={me} />
          <div>
            <h3>{me.name}</h3>
            <small className="capitalize">
              {me.role} · {me.status}
            </small>
          </div>
        </div>
        <p>
          Use fictional details. Your display name, background and contribution appear on your public profile.
          Interests and goals help us suggest resources.
        </p>
        <Form
          button={onboard ? 'Continue' : 'Save profile'}
          submit={async (f, form) => {
            if (
              (await run('profile', { ...f, interests: form.getAll('interests') }, 'Profile saved')) &&
              onboard
            )
              go(id === 1 ? 'profile/1' : 'home')
          }}
        >
          <div className="gridCards">
            <Field label="Display name" name="name" value={me.name} />
            <Field label="Location · optional" name="location" value={me.location} optional max={300} />
          </div>
          <Field label="Background · optional" name="background" value={me.background} optional max={300} />
          <Field
            label="What can you share with others? · optional"
            name="contribution"
            value={me.contribution}
            optional
            max={300}
          />
          <Field
            label="Where would you like help? · optional"
            name="needs"
            value={me.needs}
            optional
            max={300}
          />
          {onboard && (
            <Field
              label="A goal to start with · optional"
              name="goal"
              optional
              placeholder="Prepare for my first job interview"
            />
          )}
          <fieldset className="stack">
            <legend>Choose interests</legend>
            <div className="gridCards">
              {d.topics.map((t) => (
                <label className="row check" key={t.id}>
                  <input
                    type="checkbox"
                    name="interests"
                    defaultChecked={d.interests.includes(t.id)}
                    value={t.id}
                  />
                  <TopicIcon id={t.id} />
                  {t.name}
                </label>
              ))}
            </div>
          </fieldset>
        </Form>
      </section>
      {!onboard && (
        <>
          <div className="row">
            <a className="secondary" href={'#member/' + me.id}>
              Public profile
            </a>
            {creator(me.role) && (
              <a className="primary" href="#studio">
                Creator Studio
              </a>
            )}
            {staff(me.role) && (
              <a className="primary" href="#admin">
                Admin
              </a>
            )}
          </div>
          {id !== 1 && <Apply />}
          {me.custom === 1 && (
            <button className="danger" onClick={() => set(true)}>
              Delete account
            </button>
          )}
          {remove && (
            <Modal title="Delete account" close={() => set(false)}>
              <p>
                This permanently deletes your local account, your contributions and enrolments. Replies to
                your posts and bookings on your listings will also be removed.
              </p>
              <Form
                button="Delete permanently"
                submit={async (f) => {
                  if (await run('deleteAccount', f)) go('home')
                }}
              >
                <Field label="Type DELETE to confirm" name="confirm" />
              </Form>
            </Modal>
          )}
        </>
      )}
    </>
  )
}
export function PublicProfile() {
  const { d, id } = useApp(),
    p = d.profiles.find((p) => p.id === id)
  if (!p) return <Empty>Profile unavailable.</Empty>
  return (
    <>
      <div className="card stack">
        <div className="row">
          <Avatar person={p} />
          <h1>{p.name}</h1>
        </div>
        <p>{p.background}</p>
        <p>{p.contribution}</p>
        {d.experts.some((x) => x.id === id) && (
          <a className="link" href={'#mentor/' + id}>
            View mentor profile →
          </a>
        )}
      </div>
      <h2>Public contributions</h2>
      {d.posts
        .filter((x) => x.author === id)
        .map((x) => (
          <Thread key={x.id} post={x} />
        ))}
    </>
  )
}
function Goals() {
  const { d, run } = useApp(),
    [editing, edit] = useState<number | null>(null)
  return (
    <div className="card stack">
      <div className="between">
        <h2>Your goals</h2>
        <button onClick={() => edit(0)}>
          <Plus /> Add goal
        </button>
      </div>
      {!d.goals.length && <p>Start with one small action you can take this week.</p>}
      {d.goals.map((g) => (
        <div key={g.id} className="row goal">
          <label className={'row ' + (g.done ? 'strike' : '')}>
            <input type="checkbox" checked={!!g.done} onChange={() => run('goal', { id: g.id })} />
            {g.title}
          </label>
          <button className="icon push" aria-label="Edit goal" onClick={() => edit(g.id)}>
            <Pencil />
          </button>
          <button
            className="icon"
            aria-label="Delete goal"
            onClick={() => {
              if (confirm('Delete goal?')) run('goal', { id: g.id, remove: true })
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {editing !== null && (
        <Modal title={editing ? 'Edit goal' : 'New goal'} close={() => edit(null)}>
          <Form
            button="Save goal"
            submit={async (f) => {
              if (await run('goal', { ...f, id: editing })) edit(null)
            }}
          >
            <Field
              name="title"
              label="What will you work on?"
              value={d.goals.find((g) => g.id === editing)?.title}
            />
          </Form>
        </Modal>
      )}
    </div>
  )
}
export function Bookings({ host = false }: { host?: boolean }) {
  const { run, d } = useApp(),
    [review, select] = useState(0)
  const rows = d.bookings.filter((b) => (host ? !b.mine : !!b.mine))
  return (
    <section>
      <Heading>{host ? 'Your guests' : 'Bookings'}</Heading>
      <div className="stack">
        {rows.map((b) => {
          const item = d.items.find((l) => l.id === b.item)
          return (
            <article key={b.id} className="card between">
              <div className="stack tight">
                <h3>{item ? <a href={'#item/' + item.id}>{item.title}</a> : 'Listing unavailable'}</h3>
                <p>
                  {when(b.starts)} {host ? ' · ' + b.guest : ''}
                </p>
                <small>
                  {b.status} · {money(b.amount)} · Simulated
                </small>
              </div>
              <div className="row">
                {b.status === 'Confirmed' && (
                  <>
                    <button
                      onClick={() => {
                        if (confirm('Cancel this booking?')) run('cancel', { id: b.id }, 'Booking cancelled')
                      }}
                    >
                      Cancel booking
                    </button>
                    {host && (
                      <button onClick={() => run('complete', { id: b.id }, 'Marked complete')}>
                        Mark completed
                      </button>
                    )}
                  </>
                )}
                {!host && b.status === 'Completed' && !b.reviewed && (
                  <button onClick={() => select(b.id)}>Write a review</button>
                )}
              </div>
            </article>
          )
        })}
        {!rows.length && <Empty>No bookings yet.</Empty>}
      </div>
      {review > 0 && (
        <Modal title="Review your session" close={() => select(0)}>
          <Form
            button="Publish review"
            submit={async (f) => {
              if (await run('review', { ...f, id: review }, 'Review shared')) select(0)
            }}
          >
            <Field name="stars" type="number" min={1} max={5} label="Stars · 1 to 5" />
            <Field name="body" multi label="What was useful?" />
          </Form>
        </Modal>
      )}
    </section>
  )
}
function Collection({ kind }: { kind: string }) {
  const { d } = useApp()
  const path = kind === 'Course' ? 'learn' : 'challenges'
  const items = d.items.filter((l) => l.kind === kind && d.enrolled.includes(l.id))
  return (
    <section>
      <Heading href={path} more="Discover">
        {kind === 'Course' ? 'Continue learning' : 'Your challenges'}
      </Heading>
      {items.length ? (
        <Cards items={items} />
      ) : (
        <Empty>
          <a href={'#' + path}>Explore {kind.toLowerCase()}s →</a>
        </Empty>
      )}
    </section>
  )
}
export function Growth() {
  const { d } = useApp()
  const saved = (kind: string, target: number) => d.saved.some((s) => s.kind === kind && s.target === target)
  const listings = d.items.filter((l) => saved('item', l.id)),
    experts = d.experts.filter((e) => saved('expert', e.id)),
    posts = d.posts.filter((p) => saved('post', p.id))
  return (
    <>
      <h1>My Growth</h1>
      <Goals />
      <Collection kind="Course" />
      <Collection kind="Challenge" />
      <Bookings />
      <h2>Saved</h2>
      {!!listings.length && <Cards items={listings} />}
      <div className="gridCards">
        {experts.map((p) => (
          <Mentor key={p.id} person={p} />
        ))}
      </div>
      {posts.map((p) => (
        <Thread key={p.id} post={p} />
      ))}
      {!listings.length && !experts.length && !posts.length && (
        <Empty>Bookmark a mentor, listing or post to find it here.</Empty>
      )}
    </>
  )
}
export function Home() {
  const { d } = useApp()
  const words = d.goals
    .filter((g) => !g.done)
    .map((g) => g.title)
    .join(' ')
    .toLowerCase()
    .split(/\W+/)
    .filter((s) => s.length > 3)
  function score(c: number, s: string) {
    return (
      (d.interests.includes(c) ? 5 : 0) +
      (d.joined.includes(c) ? 2 : 0) +
      words.filter((w) => s.toLowerCase().includes(w)).length
    )
  }
  function ranked<T extends { category: number; title: string }>(rows: T[]) {
    return rows.slice().sort((a, b) => score(b.category, b.title) - score(a.category, a.title))
  }
  const suggested = ranked(
    d.items.filter((l) => l.status === 'Approved' && !d.enrolled.includes(l.id) && l.owner !== d.me?.id),
  )
  const appointments = d.bookings.filter((b) => b.mine && b.status === 'Confirmed')
  return (
    <>
      <div className="welcome stack">
        <div className="kicker">Your dashboard</div>
        <h1>Welcome, {d.me!.name.split(' ')[0]}</h1>
        <p>{d.goals.find((g) => !g.done)?.title || 'What would you like to work on today?'}</p>
        <a className="primary" href="#growth">
          My Growth <ArrowRight />
        </a>
      </div>
      {!!appointments.length && (
        <a className="card between" href="#growth">
          <div>
            <small>Next booking</small>
            <h3>{d.items.find((l) => l.id === appointments[0].item)?.title || 'Booking'}</h3>
            <p>{when(appointments[0].starts)}</p>
          </div>
          <ArrowRight />
        </a>
      )}
      <Goals />
      <Collection kind="Course" />
      <Collection kind="Challenge" />
      <section>
        <Heading href="topics">Your communities</Heading>
        <div className="gridCards">
          {d.topics
            .filter((t) => d.interests.includes(t.id) || d.joined.includes(t.id))
            .map((t) => (
              <a className="row card" href={'#community/' + t.id} key={t.id}>
                <TopicIcon id={t.id} />
                {t.name}
                <ArrowRight className="push" />
              </a>
            ))}
        </div>
        <a className="link" href="#profile">
          Edit interests
        </a>
      </section>
      <section>
        <Heading href="mentors">Mentors for you</Heading>
        <div className="gridCards">
          {ranked(d.experts)
            .slice(0, 3)
            .map((p) => (
              <Mentor key={p.id} person={p} />
            ))}
        </div>
      </section>
      {d.settings['AI Hub'] === 1 && (
        <a className="between card accent" href="#ai">
          <div className="row">
            <Sparkles />
            <h3>Practise a conversation in the AI Hub</h3>
          </div>
          <ArrowRight />
        </a>
      )}
      {(
        [
          ['Workshop', 'mentors'],
          ['Course', 'learn'],
          ['Opportunity', 'opportunities'],
        ] as const
      ).map(([kind, href]) => (
        <section key={kind}>
          <Heading href={href}>
            {kind === 'Workshop' ? 'Workshops' : kind === 'Course' ? 'Recommended courses' : 'Opportunities'}
          </Heading>
          <Cards items={suggested.filter((l) => l.kind === kind).slice(0, 3)} />
        </section>
      ))}
      {d.posts.length > 0 && (
        <section>
          <Heading href="community">From your community</Heading>
          <div className="stack">
            {ranked(d.posts)
              .slice(0, 2)
              .map((p) => (
                <Thread key={p.id} post={p} />
              ))}
          </div>
        </section>
      )}
      <a href="#growth" className="link">
        View saved resources and progress →
      </a>
    </>
  )
}
export function Topic() {
  const { d, id } = useApp(),
    t = d.topics.find((t) => t.id === id)
  if (!t) return <Empty>Topic unavailable.</Empty>
  return (
    <>
      <div className="between">
        <h1>{t.name}</h1>
        <Join id={t.id} />
      </div>
      <p>{t.description}</p>
      <section>
        <Heading href={'community/' + id}>Community</Heading>
        <div className="stack">
          {d.posts
            .filter((p) => p.category === id)
            .slice(0, 2)
            .map((p) => (
              <Thread key={p.id} post={p} />
            ))}
        </div>
      </section>
      <section>
        <Heading href={'mentors/' + id}>Mentors</Heading>
        <div className="gridCards">
          {d.experts
            .filter((p) => p.category === id)
            .map((p) => (
              <Mentor person={p} key={p.id} />
            ))}
        </div>
      </section>
      <h2>Explore resources</h2>
      <Cards items={d.items.filter((l) => l.status === 'Approved' && l.category === id)} />
    </>
  )
}
export function Explore() {
  const { d } = useApp()
  const routes = [
    ['mentors', 'Mentors & sessions'],
    ['learn', 'Courses'],
    ['challenges', 'Challenges'],
    ['opportunities', 'Opportunities'],
    ['ai', 'AI Hub'],
    ['support', 'Support & care'],
  ]
  if (creator(d.me?.role)) routes.push(['studio', 'Creator Studio'])
  if (staff(d.me?.role)) routes.push(['admin', 'Admin'])
  return (
    <>
      <h1>Explore</h1>
      <div className="gridCards">
        {routes.map(([path, label]) => (
          <a className="card between" href={'#' + path} key={path}>
            <h3>{label}</h3>
            <ArrowRight />
          </a>
        ))}
      </div>
      <Categories all />
    </>
  )
}

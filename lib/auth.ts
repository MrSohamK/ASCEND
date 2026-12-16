import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import type { DB } from './db'
import { check } from './actions'
export const cookie = 'ascend-demo'
export const hash = (text: string) => createHash('sha256').update(text).digest('hex')
export function identify(db: DB, token: string) {
  return (
    db.one<{ user: number }>('SELECT user FROM sessions WHERE hash=? AND expires>?', hash(token), Date.now())
      ?.user ?? 0
  )
}
export function logout(db: DB, token: string) {
  db.run('DELETE FROM sessions WHERE hash=? OR expires<=?', hash(token), Date.now())
}
const account = z.object({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{3,32}$/),
  password: z.string().min(10).max(128),
})
const derive = (password: string, salt: string) =>
  scryptSync(password, salt, 64, { N: 32768, maxmem: 67108864 })
export function login(db: DB, action: string, input: unknown, old: string) {
  let id: number
  if (action === 'demo') {
    const { handle } = z
      .object({ handle: z.enum(['member', 'creator', 'moderator', 'admin', 'professional']) })
      .parse(input)
    const demo = db.one<{ id: number }>(
      "SELECT id FROM users WHERE handle=? AND password IS NULL AND status!='Suspended'",
      handle,
    )
    check(demo, 'Demo account unavailable')
    id = demo.id
  } else {
    const { handle, password } = account.parse(input)
    if (action === 'register') {
      const { name } = z
        .object({ adult: z.literal(true), name: z.string().trim().min(1).max(80) })
        .parse(input)
      check(!db.one('SELECT 1 FROM users WHERE handle=?', handle), 'Handle already taken')
      const salt = randomBytes(16).toString('hex')
      id = db.run(
        'INSERT INTO users(handle,password,adult) VALUES(?,?,1)',
        handle,
        salt + ':' + derive(password, salt).toString('hex'),
      )
      db.run('INSERT INTO profiles(id,name) VALUES(?,?)', id, name)
    } else {
      const row = db.one<{ password: string; id: number }>(
        "SELECT password,id FROM users WHERE handle=? AND password IS NOT NULL AND status!='Suspended'",
        handle,
      )
      const [salt, passwordHash] = row?.password.split(':') ?? ['missing', '']
      const digest = derive(password, salt)
      check(
        row && timingSafeEqual(digest, Buffer.from(passwordHash, 'hex')),
        'Invalid login or unavailable account',
      )
      id = row.id
    }
  }
  logout(db, old)
  const token = randomBytes(32).toString('hex')
  db.run('INSERT INTO sessions VALUES(?,?,?)', hash(token), id, Date.now() + 86400000)
  return { id, token }
}

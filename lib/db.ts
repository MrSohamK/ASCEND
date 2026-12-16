import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { seed } from '../db/seed'
export const hosted = () =>
  process.env.ASCEND_BUILD_PREVIEW === '1' || !!process.env.VERCEL || process.env.ASCEND_PREVIEW === '1'
export function connect(path = process.env.ASCEND_DB || 'local/ascend.sqlite', time = Date.now()) {
  if (path !== ':memory:') {
    if (hosted()) throw Error('Local storage disabled in preview')
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  }
  const sql = new DatabaseSync(path)
  sql.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;')
  const db = {
    sql,
    run: (q: string, ...args: SQLInputValue[]) => Number(sql.prepare(q).run(...args).lastInsertRowid),
    all: <T>(q: string, ...args: SQLInputValue[]) => sql.prepare(q).all(...args) as T[],
    one: <T>(q: string, ...args: SQLInputValue[]) => sql.prepare(q).get(...args) as T | undefined,
    tx: <T>(fn: () => T) => {
      sql.exec('BEGIN IMMEDIATE')
      try {
        const value = fn()
        sql.exec('COMMIT')
        return value
      } catch (e) {
        sql.exec('ROLLBACK')
        throw e
      }
    },
  }
  db.tx(() => {
    if (db.one<{ user_version: number }>('PRAGMA user_version')!.user_version === 0) {
      sql.exec(readFileSync('db/001.sql', 'utf8'))
      seed(db, time)
    }
  })
  return db
}
export type DB = ReturnType<typeof connect>
let instance: DB | undefined
export function database() {
  return (instance ??= connect())
}

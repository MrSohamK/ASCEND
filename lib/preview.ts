import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { deflateRawSync, inflateRawSync } from 'node:zlib'
import { check, mutate } from './actions'
import { connect } from './db'
import { snapshot } from './read'
export const previewCookie = 'ascend-preview'
const cap = 64000
const key = () => readFileSync('.preview-key')
function seal(start: number, changes: Uint8Array) {
  const tooLarge = 'Preview storage full. Try a shorter entry or end the demo to reset.'
  check(changes.length <= cap, tooLarge)
  const stamp = Buffer.alloc(8)
  stamp.writeDoubleBE(start)
  const nonce = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), nonce)
  const body = cipher.update(Buffer.concat([stamp, deflateRawSync(changes)]))
  const token = Buffer.concat([nonce, body, cipher.final(), cipher.getAuthTag()]).toString('base64url')
  check(token.length <= 3700, tooLarge)
  return token
}
function open(token?: string) {
  if (!token || token.length > 3700) return
  const secret = key()
  try {
    const bytes = Buffer.from(token, 'base64url')
    const decipher = createDecipheriv('aes-256-gcm', secret, bytes.subarray(0, 12))
    decipher.setAuthTag(bytes.subarray(-16))
    const plain = Buffer.concat([decipher.update(bytes.subarray(12, -16)), decipher.final()])
    const start = plain.readDoubleBE()
    if (start + 86400000 <= Date.now()) return
    return { start, changes: inflateRawSync(plain.subarray(8), { maxOutputLength: cap }) }
  } catch {
    return
  }
}
const allow = new Set([
  'profile',
  'goal',
  'join',
  'post',
  'editPost',
  'removePost',
  'comment',
  'reaction',
  'save',
  'book',
  'cancel',
  'review',
  'enrol',
  'progress',
])
export function preview(token?: string, action?: string, payload: Record<string, unknown> = {}) {
  const visit = action === 'logout' ? undefined : open(token)
  const start = visit?.start ?? Date.now()
  if (action === 'demo') check(payload.handle === 'member', 'Only the member walkthrough is available')
  else if (action && action !== 'logout') {
    check(visit, 'Open the member demo to continue')
    check(allow.has(action) || action === 'chat', 'Unavailable in hosted preview')
  }
  const active = !!visit || action === 'demo'
  const db = connect(':memory:', start)
  try {
    const session = db.sql.createSession()
    if (visit?.changes.length) check(db.sql.applyChangeset(visit.changes), 'Please restart the demo')
    if (action && allow.has(action)) db.tx(() => mutate(db, 1, action, payload, 'preview'))
    return {
      data: { ...snapshot(db, active ? 1 : 0, 'preview'), hosted: true, live: false },
      token: active && action && action !== 'chat' ? seal(start, session.changeset()) : undefined,
    }
  } finally {
    db.sql.close()
  }
}

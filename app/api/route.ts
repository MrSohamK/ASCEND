import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { database, hosted } from '@/lib/db'
import { cookie, hash, identify, login, logout } from '@/lib/auth'
import { snapshot, viewer } from '@/lib/read'
import { Problem, check, mutate } from '@/lib/actions'
import { answer } from '@/lib/provider'
import { preview, previewCookie } from '@/lib/preview'
const attempts = new Map<string, number[]>()
function limit(key: string, max: number) {
  const now = Date.now()
  for (const [k, v] of attempts) if (v[v.length - 1] < now - 60000) attempts.delete(k)
  const times = (attempts.get(key) ?? []).filter((t) => t > now - 60000)
  check(times.length < max, 'Too many requests. Try again in a minute.')
  attempts.set(key, [...times, now])
}
async function chat(payload: unknown, local: boolean) {
  const p = z
    .object({
      domain: z.number().int().min(0).max(7),
      prompt: z.string().trim().min(1).max(700),
      consent: z.boolean(),
    })
    .parse(payload)
  return NextResponse.json(await answer(p.domain, p.prompt, local && p.consent))
}
export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get('origin')
    check(
      origin &&
        new URL(origin).host === req.headers.get('host') &&
        req.headers.get('sec-fetch-site') !== 'cross-site' &&
        req.headers.get('content-type') === 'application/json',
      'Invalid origin or content type',
    )
    check(Number(req.headers.get('content-length')) <= 65536)
    const { action, payload } = z
      .object({ action: z.string().min(1), payload: z.record(z.string(), z.unknown()) })
      .parse(await req.json())
    const options = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: origin.startsWith('https:'),
      path: '/',
    }
    const headers = { 'Cache-Control': 'private, no-store' }
    if (hosted()) {
      limit('preview', 500)
      const { data, token } = preview(req.cookies.get(previewCookie)?.value, action, payload)
      if (action === 'chat') return await chat(payload, false)
      const response = NextResponse.json({ data }, { headers })
      response.cookies.set(previewCookie, token ?? '', { ...options, maxAge: token ? 86400 : 0 })
      return response
    }
    const db = database()
    const old = req.cookies.get(cookie)?.value ?? ''
    let id = identify(db, old),
      token: string | undefined
    if (['demo', 'register', 'login'].includes(action)) {
      limit('auth', 40)
      const session = db.tx(() => login(db, action, payload, old))
      id = session.id
      token = session.token
    } else if (action === 'logout') {
      logout(db, old)
      token = ''
      id = 0
    } else {
      check(viewer(db, id), 'Please sign in again')
      limit('user' + id, 120)
      if (action === 'chat') {
        check(db.one<{ value: number }>("SELECT value FROM settings WHERE name='AI Hub'")?.value)
        limit('chat' + id, 15)
        return await chat(payload, true)
      }
      db.tx(() => mutate(db, id, action, payload, hash(old)))
      if (action === 'deleteAccount') {
        id = 0
        token = ''
      }
    }
    const response = NextResponse.json({ data: snapshot(db, id, hash(token ?? old)) }, { headers })
    if (token !== undefined) response.cookies.set(cookie, token, { ...options, maxAge: token ? 86400 : 0 })
    return response
  } catch (error) {
    const message =
      error instanceof Problem
        ? error.message
        : error instanceof z.ZodError
          ? 'Check ' + error.issues[0].path.join(' ') + ' · ' + error.issues[0].message
          : error instanceof Error && error.message.includes('constraint')
            ? 'Duplicate or unavailable record. Refresh to check.'
            : 'Could not complete the request. Please retry.'
    return NextResponse.json({ error: message }, { status: error instanceof Problem ? 403 : 400 })
  }
}

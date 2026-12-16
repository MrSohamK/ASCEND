import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { connect } from '../lib/db'
import { identify, login, logout } from '../lib/auth'
import { mutate } from '../lib/actions'
import { snapshot } from '../lib/read'
import { answer } from '../lib/provider'
function fixture(t: TestContext) {
  const db = connect(':memory:')
  t.after(() => db.sql.close())
  const act = (uid: number, action: string, payload: unknown, session = 'foo') =>
    db.tx(() => mutate(db, uid, action, payload, session))
  return { db, act, read: (uid = 1, session = 'foo') => snapshot(db, uid, session) }
}
test('seed counts and public projection', (t) => {
  const { read, db } = fixture(t)
  const guest = read(0)
  assert.equal(guest.topics.length, 10)
  assert.equal(guest.experts.length, 20)
  assert.equal(guest.posts.length, 30)
  assert.equal(guest.comments.length, 50)
  assert.equal(guest.items.filter((l) => l.kind === 'Course').length, 15)
  assert.equal(guest.items.filter((l) => l.kind === 'Opportunity').length, 10)
  assert.equal(guest.items.filter((l) => l.kind === 'Challenge').length, 6)
  assert.equal(guest.me, null)
  assert.equal(guest.accounts.length + guest.goals.length + guest.bookings.length, 0)
  assert.equal(
    guest.profiles.some((p) => 'password' in p || 'needs' in p || 'location' in p),
    false,
  )
  assert.equal(
    guest.steps.some((s) => s.body && !s.sample),
    false,
  )
  assert.deepEqual(db.all('PRAGMA foreign_key_check'), [])
})
test('registration is age gated, sessions rotate, private fields stay private and accounts delete', (t) => {
  const { db, act, read } = fixture(t)
  const profile = { name: 'Test Person', handle: 'unit_visitor', password: 'fictional passphrase' }
  assert.throws(() => login(db, 'register', profile, ''))
  const created = login(db, 'register', { ...profile, adult: true }, '')
  const { token, id } = created
  assert.equal(identify(db, token), id)
  assert.throws(() => login(db, 'login', { ...profile, password: 'a different password' }, ''))
  const next = login(db, 'login', profile, token)
  assert.equal(identify(db, token), 0)
  act(id, 'profile', {
    name: profile.name,
    interests: [3, 5],
    needs: 'Test only private value',
    goal: 'Read a book',
  })
  assert.ok(!JSON.stringify(read(0)).includes('Test only private value'))
  assert.throws(() => act(1, 'goal', { id: read(id).goals[0].id }))
  logout(db, next.token)
  assert.equal(identify(db, next.token), 0)
  assert.throws(() => act(1, 'deleteAccount', { confirm: 'DELETE' }))
  act(id, 'deleteAccount', { confirm: 'DELETE' })
  assert.equal(read(id).me, null)
})
test('anonymous authors hidden in other sessions and report queues, moderation audited', (t) => {
  const { act, read } = fixture(t)
  const id = Number(act(1, 'post', { category: 2, title: 'Example', body: 'An example', anonymous: true }))
  const thread = (uid: number, session = 'foo') => read(uid, session).posts.find((x) => x.id === id)
  assert.equal(thread(1)?.mine, 1)
  assert.equal(thread(1, 'bar')?.mine, 0)
  assert.equal(thread(3)?.author, null)
  assert.throws(() => act(1, 'removePost', { id }, 'bar'))
  assert.throws(() => act(4, 'editPost', { id, title: 'x', body: 'y' }))
  act(4, 'comment', { id, body: 'Test reply', anonymous: true })
  const comment = read(3).comments.find((x) => x.post === id)!
  assert.equal(comment.author, null)
  act(1, 'comment', { id, body: 'Nested', parent: comment.id })
  assert.throws(() => act(1, 'comment', { id: 2, body: 'Wrong thread', parent: comment.id }))
  act(4, 'report', { id, kind: 'post', reason: 'Example report' })
  assert.equal(read(1).reports.length, 0)
  const report = read(2).reports[0]
  assert.ok(!('author' in report || 'reporter' in report))
  const decision = { id: report.id, status: 'Resolved', hide: true }
  assert.throws(() => act(4, 'moderate', decision))
  act(2, 'moderate', decision)
  assert.equal(thread(1), undefined)
  assert.equal(read(0).comments.filter((x) => x.post === id).length, 0)
  assert.equal(read(3).audit[0].action, 'moderate')
})
test('admin controls, professional approval and content review', (t) => {
  const { act, read } = fixture(t)
  act(1, 'apply', { kind: 'professional', pitch: 'Fictional educator' })
  assert.throws(() => act(2, 'application', { id: 1, approve: true, reviewed: true }))
  assert.throws(() => act(3, 'application', { id: 1, approve: true }))
  act(3, 'application', { id: 1, approve: true, reviewed: true })
  assert.equal(read().me?.role, 'professional')
  const listing = {
    title: 'Career laboratory',
    category: 3,
    kind: 'Course',
    duration: 1,
    price: 400,
    body: 'Practice interviews',
    curriculum: 'Getting started | Hello | Welcome\nPractice | Try | Tell your story',
  }
  const id = act(1, 'listing', listing)
  assert.equal(
    read(0).items.some((l) => l.id === id),
    false,
  )
  act(1, 'submit', { id })
  assert.throws(() => act(2, 'decision', { id, approve: true }))
  act(3, 'decision', { id, approve: true })
  assert.ok(read(0).items.some((l) => l.id === id))
  assert.throws(() => act(1, 'setting', { name: 'Community' }))
  act(3, 'setting', { name: 'Community' })
  assert.throws(() => act(1, 'join', { id: 3 }))
  assert.equal(read(0).posts.length, 0)
  assert.throws(() => act(3, 'setting', { name: 'Commission', value: 30 }))
  act(3, 'account', { id: 1, status: 'Suspended' })
  assert.equal(read(1).me, null)
  assert.throws(() => act(1, 'goal', { title: 'Suspended' }))
})
test('booking limits, completion, cancellation and review ownership', (t) => {
  const { act, read, db } = fixture(t)
  const slot = read().slots.find((s) => s.item === 1)!
  const id = act(1, 'book', { id: slot.id })
  assert.equal(read().bookings.find((b) => b.id === id)?.fee, 50)
  assert.throws(() => act(5, 'book', { id: slot.id }))
  assert.throws(() => act(5, 'cancel', { id }))
  assert.throws(() => act(4, 'complete', { id }))
  assert.throws(() => act(1, 'review', { id, stars: 4, body: 'Good' }))
  act(1, 'cancel', { id })
  const next = act(5, 'book', { id: slot.id })
  db.run('UPDATE slots SET starts=? WHERE id=?', Date.now() - 3600000, slot.id)
  act(4, 'complete', { id: next })
  const review = { id: next, stars: 5, body: 'Practice review' }
  assert.throws(() => act(1, 'review', review))
  act(5, 'review', review)
  assert.throws(() => act(5, 'review', review))
  assert.equal(read(0).reviews[0].stars, 5)
})
for (const kind of ['Course', 'Challenge'])
  test(kind + ' guards progress and enrolment', (t) => {
    const { act, read } = fixture(t)
    const data = read(),
      id = data.items.find((l) => l.kind === kind && !data.enrolled.includes(l.id))!.id
    const step = data.steps.find((s) => s.item === id && !s.sample)!
    assert.equal(step.body, null)
    const progress = { id: step.id, item: id }
    assert.throws(() => act(1, 'progress', progress))
    act(1, 'enrol', { id })
    assert.throws(() => act(1, 'enrol', { id }))
    assert.throws(() => act(1, 'progress', { ...progress, item: data.enrolled[0] }))
    act(1, 'progress', progress)
    assert.equal(read().steps.find((s) => s.id === step.id)?.done, 1)
    assert.ok(read().steps.find((s) => s.id === step.id)?.body)
    assert.equal(read(0).steps.find((s) => s.id === step.id)?.body, null)
  })
test('custom text never activates the external provider', async () => {
  const result = await answer(2, 'Example generated input', true)
  assert.equal(result.live, false)
  assert.match((await answer(0, 'I want to hurt myself', false)).answer, /112/)
})

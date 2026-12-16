import { useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, LockKeyhole, LifeBuoy } from 'lucide-react'
import type { Expert, Item } from '@/lib/read'
import { useApp, Modal, Form, Heading, Tools, Avatar, art, money, when, useFilters, Empty } from './core'
import { Thread, Compose } from './Community'
export function Mentor({ person: p }: { person: Expert }) {
  const { d } = useApp()
  const link = '#mentor/' + p.id
  const next = d.slots.find((s) =>
    d.items.some((i) => i.owner === p.id && i.status === 'Approved' && s.item === i.id),
  )
  return (
    <div className="card stack">
      <div className="between">
        <a className="row" href={link}>
          <Avatar person={p} />
          <div>
            <h3>{p.name}</h3>
            <small>{p.title}</small>
          </div>
        </a>
        <Tools kind="expert" id={p.id} />
      </div>
      <p>{p.tags}</p>
      <small>
        {p.credential
          ? p.credential + ' · Fictional professional'
          : next
            ? 'Next opening · ' + when(next.starts)
            : 'No open sessions'}
      </small>
      <a className="link row" href={link}>
        View profile <ArrowRight />
      </a>
    </div>
  )
}
function Progress({ id }: { id: number }) {
  const { d } = useApp(),
    steps = d.steps.filter((s) => s.item === id),
    done = steps.filter((s) => s.done).length
  if (!steps.length || !d.enrolled.includes(id)) return null
  return (
    <div className="stack tight">
      <progress aria-label="Completion" value={done} max={steps.length} />
      <small>
        {done} of {steps.length} complete {steps.length === done ? '· Finished' : ''}
      </small>
    </div>
  )
}
const scheduled = (l: Item) => l.kind === 'Session' || l.kind === 'Workshop'
function Listing({ item: l }: { item: Item }) {
  const { d } = useApp()
  const href = '#item/' + l.id
  const next = d.slots.find((s) => s.item === l.id)
  return (
    <div className="card stack listing">
      <a href={href} className="cover" style={{ backgroundImage: art(l.category) }}>
        <span>{l.kind}</span>
      </a>
      <div className="between">
        <small>{d.experts.find((p) => p.id === l.owner)?.name}</small>
        <Tools kind="item" id={l.id} />
      </div>
      <h3>
        <a href={href}>{l.title}</a>
      </h3>
      <Progress id={l.id} />
      {scheduled(l) && (
        <small>
          {next ? when(next.starts) : 'No open times'} · {l.duration} min
        </small>
      )}
      <div className="between tail">
        <strong>{l.kind === 'Opportunity' ? 'Demo' : money(l.price)}</strong>
        <a className="link row tight" href={href}>
          {d.enrolled.includes(l.id) ? 'Continue' : 'Details'}
          <ArrowRight />
        </a>
      </div>
    </div>
  )
}
export function Cards({ items }: { items: Item[] }) {
  return items.length ? (
    <div className="gridCards">
      {items.map((l) => (
        <Listing key={l.id} item={l} />
      ))}
    </div>
  ) : (
    <Empty />
  )
}
export function Market() {
  const { d, route } = useApp(),
    [tab, select] = useState('All'),
    [free, toggle] = useState(false)
  const { match, filters } = useFilters()
  const mentors = route === 'mentors',
    learn = route === 'learn',
    opps = route === 'opportunities'
  const title = mentors ? 'Mentors & sessions' : learn ? 'Courses' : opps ? 'Opportunities' : 'Challenges'
  const tabs = mentors
    ? ['All', 'Sessions', 'Workshops']
    : learn
      ? ['All', 'My learning']
      : opps
        ? ['All', 'Job', 'Internship', 'Referral', 'Mentorship', 'Freelance', 'Workshop', 'Event']
        : ['All', 'Joined']
  const items = d.items.filter(
    (l) =>
      l.status === 'Approved' &&
      (mentors ? scheduled(l) : l.kind === (learn ? 'Course' : opps ? 'Opportunity' : 'Challenge')) &&
      match([l.title, l.body, d.experts.find((p) => p.id === l.owner)?.name].join(' '), l.category) &&
      (!free || l.price === 0) &&
      (tab === 'All' ||
        (mentors ? tab === l.kind + 's' : opps ? l.title.includes(tab) : d.enrolled.includes(l.id))),
  )
  const people = d.experts.filter(
    (p) =>
      match([p.name, p.tags, p.title, p.experience].join(' '), p.category) &&
      (!free || items.some((l) => l.owner === p.id)),
  )
  return (
    <>
      <h1>{title}</h1>
      <p>
        {mentors
          ? 'Find a mentor, try a one-to-one session or learn in a workshop. All profiles are fictional.'
          : learn
            ? 'Preview a lesson or pick up where you left off.'
            : opps
              ? 'Discover sample openings. Applications are closed in this demo.'
              : 'Practise a little each day. Take breaks when you need them.'}
      </p>
      <div className="between">
        {filters}
        {!opps && (
          <label className="row">
            <input type="checkbox" checked={free} onChange={() => toggle(!free)} />
            Free only
          </label>
        )}
      </div>
      <div className="row tabs">
        {tabs.map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => select(t)}>
            {t}
          </button>
        ))}
      </div>
      {mentors && tab === 'All' && people.length > 0 && (
        <section>
          <Heading>Mentors</Heading>
          <div className="gridCards">
            {people.map((p) => (
              <Mentor person={p} key={p.id} />
            ))}
          </div>
        </section>
      )}
      {mentors && <h2>Sessions & workshops</h2>}
      <Cards items={items} />
    </>
  )
}
function Reviews({ items }: { items: Item[] }) {
  const { d } = useApp(),
    reviews = d.reviews.filter((r) => items.some((l) => l.id === r.item))
  return (
    <section>
      <Heading>Member reviews</Heading>
      <div className="stack">
        {reviews.length ? (
          reviews.map((r, i) => (
            <div className="card" key={i}>
              <strong>{r.stars} / 5</strong>
              <p>{r.body}</p>
            </div>
          ))
        ) : (
          <small>No reviews yet. Only members with a completed booking can review.</small>
        )}
      </div>
    </section>
  )
}
export function Storefront() {
  const { d, id } = useApp(),
    p = d.experts.find((e) => e.id === id)
  if (!p) return <Empty>Profile unavailable.</Empty>
  const items = d.items.filter((l) => l.owner === p.id && l.status === 'Approved')
  return (
    <>
      <a className="link" href="#mentors">
        ← All mentors
      </a>
      <div className="card stack">
        <div className="between">
          <div className="row">
            <Avatar person={p} />
            <div>
              <h1>{p.name}</h1>
              <p>{p.title}</p>
            </div>
          </div>
          <Tools kind="expert" id={p.id} />
        </div>
        <small>{p.credential || 'Self-reported experience'} · Fictional profile</small>
        <strong>{p.tags}</strong>
        <p>{p.experience}</p>
        <p>
          {p.background} {p.contribution}
        </p>
      </div>
      {p.credential && (
        <a className="link" href="#support">
          Find real support →
        </a>
      )}
      {items.length > 0 && <Cards items={items} />}
      <Reviews items={items} />
    </>
  )
}
export function Detail() {
  const { d, id, run, auth, go } = useApp(),
    l = d.items.find((l) => l.id === id)
  const [slot, pick] = useState(0),
    [checkout, show] = useState(false),
    [compose, write] = useState(false)
  if (!l) return <Empty>This listing is unavailable.</Empty>
  const owner = d.experts.find((p) => p.id === l.owner)
  const steps = d.steps.filter((s) => s.item === l.id)
  const times = d.slots.filter((s) => s.item === l.id)
  const booked = d.bookings.find((b) => b.mine && b.item === l.id && b.status === 'Confirmed')
  const enrolled = d.enrolled.includes(id),
    booking = scheduled(l),
    approved = l.status === 'Approved',
    challenge = l.kind === 'Challenge'
  const price = money(l.price)
  const back = booking
    ? 'mentors'
    : challenge
      ? 'challenges'
      : l.kind === 'Course'
        ? 'learn'
        : 'opportunities'
  const label = booking ? 'Book a place' : challenge ? 'Join challenge' : 'Enrol now'
  return (
    <>
      <a className="link" href={'#' + back}>
        ← Back to {back}
      </a>
      <div className="card stack">
        <div className="between">
          <small>
            {l.kind}{' '}
            {booking ? ' · ' + l.duration + ' minutes' : challenge ? ' · ' + l.duration + ' days' : ''} ·{' '}
            {l.status}
          </small>
          {approved && <Tools kind="item" id={id} />}
        </div>
        <h1>{l.title}</h1>
        {owner && (
          <a href={'#mentor/' + owner.id} className="row">
            <Avatar person={owner} />
            {owner.name} · {owner.title}
          </a>
        )}
        <p className="copy">{l.body}</p>
        {l.kind === 'Opportunity' ? (
          approved &&
          l.link && (
            <a className="link row tight" href={l.link} rel="noopener noreferrer" target="_blank">
              View sample application site <ArrowUpRight />
            </a>
          )
        ) : l.owner === d.me?.id || !approved ? (
          <small>Listing preview</small>
        ) : enrolled ? (
          <Progress id={id} />
        ) : booking && !d.settings.Bookings ? (
          <Empty>Bookings are paused.</Empty>
        ) : (
          <>
            <h3>{price} · Demo only</h3>
            {booked && (
              <a className="link" href="#growth">
                Confirmed · {when(booked.starts)} · Manage →
              </a>
            )}
            {booking && (
              <>
                <h3 className="row">
                  <CalendarDays /> Choose a time
                </h3>
                <div className="row tabs">
                  {times.map((s) => (
                    <button key={s.id} aria-pressed={s.id === slot} onClick={() => pick(s.id)}>
                      {when(s.starts)}
                    </button>
                  ))}
                  {!times.length && <small>No available times</small>}
                </div>
              </>
            )}
            <button
              className="primary"
              disabled={booking && !times.some((s) => s.id === slot)}
              onClick={() => (d.me ? show(true) : auth())}
            >
              {label}
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      {checkout && (
        <Modal title="Demo checkout" close={() => show(false)}>
          <h3>{l.title}</h3>
          {booking && slot > 0 && times.some((s) => s.id === slot) && (
            <p>{when(times.find((s) => s.id === slot)!.starts)}</p>
          )}
          <p>
            Total · {price}. No money will be charged. This demo does not arrange a real session or contact a
            creator.
          </p>
          <Form
            button={booking ? 'Confirm booking' : 'Confirm enrolment'}
            submit={async () => {
              if (
                await run(
                  booking ? 'book' : 'enrol',
                  { id: booking ? slot : l.id },
                  booking ? 'Demo booking confirmed' : 'You’re in',
                )
              ) {
                show(false)
                pick(0)
                if (booking) go('growth')
              }
            }}
          >
            <label className="row">
              <input type="checkbox" required />I understand this is a simulation.
            </label>
          </Form>
        </Modal>
      )}
      {steps.length > 0 && (
        <section className="stack">
          <h2>{challenge ? 'Daily check-ins' : 'Course curriculum'}</h2>
          {steps.map((s, i) => (
            <div key={s.id}>
              {s.section !== steps[i - 1]?.section && <h3 className="heading">{s.section}</h3>}
              <details
                className="card"
                open={!!s.sample || i === steps.findIndex((j) => !!j.body && !j.done)}
              >
                <summary>
                  {s.done ? '✓ ' : ''}
                  {s.title}
                  {s.sample ? ' · Free sample' : ''}
                  {!s.body && <LockKeyhole size={16} />}
                </summary>
                <div className="stack">
                  <p>{s.body || 'Enrol to unlock this activity.'}</p>
                  {s.video && (
                    <a href={s.video} className="link" target="_blank" rel="noopener noreferrer">
                      Open lesson video ↗
                    </a>
                  )}
                  {enrolled && (
                    <button onClick={() => run('progress', { id: s.id, item: id }, 'Progress saved')}>
                      {s.done ? 'Mark incomplete' : 'Mark complete'}
                    </button>
                  )}
                </div>
              </details>
            </div>
          ))}
        </section>
      )}
      {challenge && enrolled && d.settings.Community === 1 && (
        <section className="stack">
          <div className="between">
            <h2>Challenge discussion</h2>
            <button onClick={() => write(true)}>Share a check-in</button>
          </div>
          <small>These posts also appear in Community.</small>
          {d.posts
            .filter((p) => p.challenge === id)
            .map((p) => (
              <Thread key={p.id} post={p} />
            ))}
          {compose && <Compose category={l.category} challenge={id} close={() => write(false)} />}
        </section>
      )}
      {booking && <Reviews items={[l]} />}
    </>
  )
}
export function Support() {
  const { d } = useApp()
  return (
    <>
      <h1>Support & care</h1>
      <div className="card stack">
        <LifeBuoy />
        <h2>Need help now?</h2>
        <p>
          ASCEND is a demo for education and peer conversation. It has no crisis monitoring, diagnosis,
          therapy or clinical bookings. If you are in immediate danger, call your local emergency number.
        </p>
        <div className="row">
          <a className="primary" href="tel:112">
            India emergency · 112
          </a>
          <a className="secondary" href="tel:14416">
            Tele-MANAS India · 14416
          </a>
        </div>
        <p>
          For ongoing care, contact a qualified professional directly. Confirm their registration with the
          appropriate authority before sharing personal information.
        </p>
      </div>
      <h2>Demo directory</h2>
      <p>These educators are fictional. The review status illustrates an example process only.</p>
      <div className="gridCards">
        {d.experts
          .filter((p) => p.credential)
          .map((p) => (
            <Mentor key={p.id} person={p} />
          ))}
      </div>
      <div className="card stack">
        <h3>Facilitated support groups</h3>
        <small>Closed in this demo</small>
        <p>
          Groups would require trained facilitators, clear confidentiality rules and a crisis escalation plan.
        </p>
        <a className="link" href="#community/1">
          Explore general wellbeing discussions →
        </a>
      </div>
    </>
  )
}

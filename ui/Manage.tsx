import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Item } from '@/lib/read'
import { useApp, Empty, Field, Form, Modal, Category, Heading, when, money } from './core'
import { Bookings } from './Member'
function Editor({ item, close }: { item?: Item; close: () => void }) {
  const { d, run } = useApp(),
    [kind, set] = useState(item?.kind || 'Session')
  const course = kind === 'Course',
    challenge = kind === 'Challenge',
    opportunity = kind === 'Opportunity'
  const steps = d.steps.filter((s) => s.item === item?.id)
  const value = steps
    .map((s) => (course ? [s.section, s.title, s.body, s.video || ''].join(' | ') : s.body))
    .join('\n')
  return (
    <Modal title={item ? 'Edit listing' : 'New listing'} close={close}>
      <p>Offer educational content only. Use fictional examples. Editing pauses publication until review.</p>
      <Form
        button="Save draft"
        submit={async (f) => {
          if (await run('listing', { ...f, id: item?.id, kind }, 'Draft saved')) close()
        }}
      >
        {!item && (
          <label>
            Format
            <select value={kind} onChange={(e) => set(e.target.value)}>
              {['Session', 'Workshop', 'Course', 'Challenge', 'Opportunity'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        <Category value={item?.category} />
        <Field label="Title" name="title" value={item?.title} />
        <Field label="Description" name="body" multi value={item?.body} />
        {opportunity ? (
          <>
            <input type="hidden" name="price" value="0" />
            <Field type="url" label="Application link · HTTPS" name="link" value={item?.link} max={500} />
          </>
        ) : (
          <Field
            type="number"
            name="price"
            label="Price in INR · 0 for free"
            value={item?.price ?? 0}
            min={0}
            max={100000}
          />
        )}
        {opportunity || course ? (
          <input type="hidden" name="duration" value="1" />
        ) : (
          <Field
            key={kind}
            label={challenge ? 'Duration in days' : 'Duration in minutes'}
            type="number"
            name="duration"
            value={item?.duration || (challenge ? 7 : 45)}
            min={1}
            max={180}
          />
        )}
        {(course || challenge) && (
          <>
            <Field
              label={
                course
                  ? 'One lesson per line · first lesson is public'
                  : 'One task per line · repeats to fill the challenge'
              }
              name="curriculum"
              value={value}
              multi
              max={12000}
              placeholder={
                course ? 'Module | Lesson | Text | Optional HTTPS video URL' : 'Prepare your reading list'
              }
            />
            {course && (
              <small>
                Separate the module name, lesson title, content and optional video link with vertical bars.
              </small>
            )}
          </>
        )}
      </Form>
    </Modal>
  )
}
function Availability({ item }: { item: Item }) {
  const { d, run } = useApp()
  return (
    <details>
      <summary>Availability</summary>
      <div className="stack">
        {d.slots
          .filter((s) => s.item === item.id)
          .map((s) => (
            <div className="between" key={s.id}>
              <span>{when(s.starts)}</span>
              <button onClick={() => run('removeSlot', { id: s.id }, 'Slot removed')}>Remove</button>
            </div>
          ))}
        <Form
          button="Add opening"
          submit={(f) =>
            run('slot', { id: item.id, starts: Date.parse(f.starts + ':00+05:30') }, 'Time added')
          }
        >
          <Field label="Date and time · India Standard Time" type="datetime-local" name="starts" />
        </Form>
      </div>
    </details>
  )
}
export function Studio() {
  const { d, run } = useApp(),
    me = d.me!,
    p = d.experts.find((e) => e.id === me.id)
  const [editor, edit] = useState<number | null>(null)
  if (!p) return <Empty>Apply as a creator in Profile.</Empty>
  const items = d.items.filter((l) => l.owner === me.id)
  const sales = [...d.sales, ...d.bookings.filter((b) => !b.mine && b.status !== 'Cancelled')]
  const gross = sales.reduce((v, l) => v + l.amount, 0),
    fees = sales.reduce((v, l) => v + l.fee, 0)
  return (
    <>
      <div className="between">
        <h1>Creator Studio</h1>
        <button className="primary" onClick={() => edit(0)}>
          <Plus />
          New listing
        </button>
      </div>
      <small>
        Simulated income includes confirmed bookings and enrolments. New transactions use a{' '}
        {d.settings.Commission}% platform fee.
      </small>
      <div className="gridCards">
        {[
          ['Enrolments', d.sales.length],
          ['Gross', money(gross)],
          ['Fees', money(fees)],
          ['Estimated net', money(gross - fees)],
        ].map(([label, total]) => (
          <div className="card stack" key={label}>
            <small>{label}</small>
            <h2>{total === 'Free' ? '₹0' : total}</h2>
          </div>
        ))}
      </div>
      <details className="card">
        <summary>Enrolment history</summary>
        {d.sales.length ? (
          d.sales.map((s, i) => (
            <p key={i}>
              {s.title} · {money(s.amount)} · fee ₹{s.fee}
            </p>
          ))
        ) : (
          <small>No enrolments</small>
        )}
      </details>
      <details className="card">
        <summary>Creator profile</summary>
        <Form submit={(f) => run('expert', f, 'Profile updated')}>
          <Category value={p.category} />
          <Field name="title" label="Headline" value={p.title} />
          <Field name="tags" label="Topics" value={p.tags} />
          <Field name="experience" label="Experience" multi value={p.experience} />
        </Form>
      </details>
      <a className="link" href={'#mentor/' + p.id}>
        View storefront →
      </a>
      <h2>Your listings</h2>
      {!items.length && <Empty>Create your first draft to get started.</Empty>}
      {items.map((l) => (
        <div key={l.id} className="card stack">
          <div className="between">
            <div>
              <small>
                {l.kind} · {l.status} · {money(l.price)}
              </small>
              <h3>
                <a href={'#item/' + l.id}>{l.title}</a>
              </h3>
            </div>
            <div className="row">
              {['Draft', 'Approved', 'Rejected'].includes(l.status) && (
                <button onClick={() => edit(l.id)}>Edit</button>
              )}
              {l.status === 'Draft' && (
                <button
                  className="primary"
                  onClick={() => run('submit', { id: l.id }, 'Submitted for review')}
                >
                  Submit for review
                </button>
              )}
            </div>
          </div>
          {l.status === 'Approved' && ['Session', 'Workshop'].includes(l.kind) && <Availability item={l} />}
        </div>
      ))}
      {editor !== null && <Editor item={items.find((l) => l.id === editor)} close={() => edit(null)} />}
      <Bookings host />
    </>
  )
}
function Reports() {
  const { d, run } = useApp()
  return (
    <section>
      <Heading>Reports</Heading>
      <div className="stack">
        {d.reports.length === 0 && <Empty>No reports.</Empty>}
        {d.reports.map((r) => (
          <article className="card stack" key={r.id}>
            <small>
              #{r.id} · {r.kind} {r.target} · {r.status}
            </small>
            <h3>{r.reason}</h3>
            <p>{r.content || 'Content removed'}</p>
            <Form
              button="Update report"
              submit={(f) =>
                run('moderate', { id: r.id, status: f.status, hide: !!f.hide }, 'Report updated')
              }
            >
              <label>
                Status
                <select name="status" defaultValue={r.status}>
                  {['Pending', 'Under Review', 'Resolved', 'Escalated'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {(['comment', 'post'].includes(r.kind) || (r.kind === 'item' && d.me?.role === 'admin')) && (
                <label className="row">
                  <input name="hide" type="checkbox" /> Hide this content
                </label>
              )}
            </Form>
          </article>
        ))}
      </div>
    </section>
  )
}
function Reviews() {
  const { d, run } = useApp()
  const applications = d.applications.filter((a) => a.status === 'Pending'),
    listings = d.items.filter((l) => l.status === 'Pending')
  return (
    <>
      <h2>Creator applications</h2>
      {!applications.length && <Empty>No pending applications.</Empty>}
      {applications.map((a) => (
        <article key={a.user} className="card stack">
          <h3>
            {d.profiles.find((p) => p.id === a.user)?.name} · {a.kind}
          </h3>
          <p>{a.pitch}</p>
          <Form
            button="Approve application"
            submit={(f) =>
              run(
                'application',
                { id: a.user, approve: true, reviewed: !!f.reviewed },
                'Application approved',
              )
            }
          >
            {a.kind === 'professional' && (
              <label className="row">
                <input type="checkbox" required name="reviewed" />I completed the separate simulated
                credential review.
              </label>
            )}
          </Form>
          <button onClick={() => run('application', { id: a.user, approve: false }, 'Application rejected')}>
            Reject application
          </button>
        </article>
      ))}
      <h2>Publication requests</h2>
      {!listings.length && <Empty>No listings awaiting review.</Empty>}
      {listings.map((l) => (
        <article key={l.id} className="card stack">
          <small>
            {l.kind} · {money(l.price)}
          </small>
          <h3>{l.title}</h3>
          <p>{l.body}</p>
          <p>{l.link}</p>
          {d.steps
            .filter((s) => s.item === l.id)
            .map((s) => (
              <details key={s.id}>
                <summary>
                  {s.section} · {s.title}
                </summary>
                <p>
                  {s.body} {s.video}
                </p>
              </details>
            ))}
          <div className="row">
            {[true, false].map((approve) => (
              <button
                key={String(approve)}
                onClick={() => run('decision', { id: l.id, approve }, 'Decision recorded')}
              >
                {approve ? 'Approve' : 'Reject'}
              </button>
            ))}
          </div>
        </article>
      ))}
    </>
  )
}
function Controls() {
  const { d, run } = useApp()
  return (
    <>
      <details className="card">
        <summary>Accounts</summary>
        <div className="stack">
          {d.accounts.map((a) => (
            <div key={a.id} className="between">
              <div>
                {d.profiles.find((p) => p.id === a.id)?.name || 'Account #' + a.id}
                <small>
                  {a.role} · {a.status}
                </small>
              </div>
              {a.role !== 'admin' && (
                <select
                  aria-label={'Status of account ' + a.id}
                  value={a.status}
                  onChange={(e) => run('account', { id: a.id, status: e.target.value }, 'Account updated')}
                >
                  {['Active', 'Warned', 'Suspended'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </div>
      </details>
      <details className="card">
        <summary>Feature settings and commission</summary>
        <div className="stack">
          {Object.entries(d.settings)
            .filter(([name]) => name !== 'Commission')
            .map(([name, value]) => (
              <label className="row" key={name}>
                <input
                  type="checkbox"
                  checked={!!value}
                  onChange={() => run('setting', { name }, 'Setting updated')}
                />
                {name}
              </label>
            ))}
          <Form
            button="Update commission"
            submit={(f) => run('setting', { name: 'Commission', value: f.value }, 'Commission saved')}
          >
            <Field
              type="number"
              name="value"
              min={5}
              max={20}
              label="Platform fee · 5–20%"
              value={d.settings.Commission}
            />
          </Form>
        </div>
      </details>
      <details className="card">
        <summary>Communities</summary>
        <div className="stack">
          {d.topics.map((t) => (
            <div key={t.id} className="between">
              {t.name}
              <button onClick={() => run('space', { id: t.id }, 'Community updated')}>
                {t.enabled ? 'Pause' : 'Enable'}
              </button>
            </div>
          ))}
          <Form button="Add category" submit={(f) => run('category', f, 'Category added')}>
            <Field name="name" label="Category name" />
            <Field name="tags" label="Subcategories · separate with commas" />
          </Form>
        </div>
      </details>
    </>
  )
}
export function Admin() {
  const { d } = useApp(),
    admin = d.me?.role === 'admin'
  return (
    <>
      <h1>{admin ? 'Administration' : 'Moderation'}</h1>
      <small>Fictional data · Report queues omit anonymous author and reporter identities.</small>
      {admin && (
        <p>
          {d.accounts.length} accounts · {d.items.length} listings · {d.reports.length} reports
        </p>
      )}
      <Reports />
      {admin && (
        <>
          <Reviews />
          <Controls />
        </>
      )}
      <details className="card">
        <summary>Recent audit history</summary>
        <div className="stack">
          {d.audit.map((a) => (
            <p key={a.id}>
              {when(a.created)} · Account {a.actor} · {a.action} {a.target} · {a.state}
            </p>
          ))}
        </div>
      </details>
    </>
  )
}

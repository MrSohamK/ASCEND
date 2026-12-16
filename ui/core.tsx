import { createContext, useContext, useState, type ReactNode, useRef, useEffect } from 'react'
import {
  Bookmark,
  Flag,
  X,
  Brain,
  Dumbbell,
  BriefcaseBusiness,
  Mic,
  Heart,
  Shirt,
  Leaf,
  BookOpen,
  Wallet,
  Users,
  Mountain,
  Search,
} from 'lucide-react'
import type { Data, Profile } from '@/lib/read'
export type Payload = Record<string, unknown>
export type Result = { data?: Data; answer?: string; live?: boolean }
export const context = createContext<{
  d: Data
  route: string
  id: number
  go: (path: string) => void
  auth: (mode?: string) => void
  run: (action: string, payload?: Payload, message?: string) => Promise<Result | undefined>
  error: string
  busy: boolean
}>(null!)
export const useApp = () => useContext(context)
export function Logo() {
  return (
    <a className="logo" href="#home" aria-label="ASCEND home">
      <svg viewBox="0 0 48 42" width="42" aria-hidden>
        <path fill="#a38afe" d="M0 39 23 1l6 10L12 39z" />
        <path fill="#8360ff" d="m19 39 14-23 14 23H36l-3-5-3 5z" />
      </svg>
      ASCEND
    </a>
  )
}
const icons = [Mountain, Brain, Dumbbell, BriefcaseBusiness, Mic, Heart, Shirt, Leaf, BookOpen, Wallet, Users]
export function TopicIcon({ id }: { id: number }) {
  const Icon = icons[id] ?? Mountain
  return <Icon aria-hidden />
}
export const art = (id: number) => 'url(' + (id <= 10 ? '/topic-' + id + '.webp' : '/summit.webp') + ')'
export function Avatar({ person }: { person?: Profile }) {
  return person?.face ? (
    <img alt="" className="avatar" src={'/face-' + person.face + '.webp'} />
  ) : (
    <span className="avatar">{person?.name.slice(0, 1) ?? 'A'}</span>
  )
}
export const money = (n: number) => (n ? '₹' + n.toLocaleString('en-IN') : 'Free')
export const when = (n: number) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(n) + ' IST'
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { error, busy } = useApp()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
        {error && <p role="alert">{error}</p>}
        {busy && <small>Working…</small>}
      </div>
    </dialog>
  )
}
export function Form({
  children,
  submit,
  button = 'Save changes',
}: {
  children: ReactNode
  submit: (data: Record<string, string>, form: FormData) => unknown
  button?: string
}) {
  const { busy } = useApp()
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        submit(Object.fromEntries(f) as Record<string, string>, f)
      }}
    >
      {children}
      <button disabled={busy} className="primary">
        {button}
      </button>
    </form>
  )
}
export function Field({
  label,
  name,
  value = '',
  multi = false,
  optional = false,
  type = 'text',
  placeholder,
  max,
  min,
}: {
  label: string
  name: string
  value?: string | number
  multi?: boolean
  optional?: boolean
  type?: string
  placeholder?: string
  max?: number
  min?: number
}) {
  const props = {
    name,
    defaultValue: value,
    required: !optional,
    placeholder,
    maxLength: max ?? (multi ? 3000 : 110),
  }
  return (
    <label>
      {label}
      {multi ? (
        <textarea {...props} />
      ) : (
        <input
          {...props}
          type={type}
          min={min}
          max={type === 'number' ? max : undefined}
          minLength={type === 'password' ? 10 : undefined}
        />
      )}
    </label>
  )
}
export function Category({ value = 1 }: { value?: number }) {
  const { d } = useApp()
  return (
    <label>
      Category
      <select name="category" defaultValue={value}>
        {d.topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </label>
  )
}
export function useFilters() {
  const { d, id } = useApp()
  const [q, search] = useState(''),
    [category, set] = useState(id)
  const match = (s: string, c: number) =>
    (!category || category === c) && s.toLowerCase().includes(q.trim().toLowerCase())
  const filters = (
    <div className="row filters">
      <label className="search">
        <Search />
        <input aria-label="Search" placeholder="Search…" value={q} onChange={(e) => search(e.target.value)} />
      </label>
      <select aria-label="Category" value={category} onChange={(e) => set(+e.target.value)}>
        <option value="0">All categories</option>
        {d.topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  )
  return { match, filters, category }
}
type Target = { kind: string; id: number }
export function Tools({ kind, id, reportOnly = false }: { reportOnly?: boolean } & Target) {
  const { d, run, auth } = useApp(),
    [open, set] = useState(false)
  const saved = d.saved.some((x) => x.kind === kind && x.target === id)
  return (
    <div className="row tight">
      {!reportOnly && (
        <button
          className={'icon ' + (saved ? 'active' : '')}
          title={saved ? 'Unsave' : 'Save'}
          aria-label={saved ? 'Unsave' : 'Save'}
          aria-pressed={saved}
          onClick={() => run('save', { kind, id }, saved ? 'Removed from saved' : 'Saved to My Growth')}
        >
          <Bookmark fill={saved ? 'currentColor' : 'none'} />
        </button>
      )}
      {!d.hosted && (
        <button
          className="icon"
          aria-label="Report"
          title="Report"
          onClick={() => (d.me ? set(true) : auth())}
        >
          <Flag />
        </button>
      )}
      {open && (
        <Modal title="Report a concern" close={() => set(false)}>
          <p>This is a demo moderation queue. For immediate danger in India, call 112.</p>
          <Form
            button="Send report"
            submit={async (f) => {
              if (await run('report', { ...f, kind, id }, 'Report sent for review')) set(false)
            }}
          >
            <Field label="Reason" name="reason" multi />
          </Form>
        </Modal>
      )}
    </div>
  )
}
export function Empty({
  children = 'No matches. Try another search or category.',
}: {
  children?: ReactNode
}) {
  return <div className="empty">{children}</div>
}
export function Heading({
  children,
  href,
  more = 'View all',
}: {
  children: ReactNode
  href?: string
  more?: string
}) {
  return (
    <div className="between heading">
      <h2>{children}</h2>
      {href && (
        <a className="link" href={'#' + href}>
          {more} →
        </a>
      )}
    </div>
  )
}

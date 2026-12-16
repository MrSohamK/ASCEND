'use client'
import { useState, useSyncExternalStore, useRef } from 'react'
import {
  House,
  Users,
  Compass,
  GraduationCap,
  Trophy,
  BriefcaseBusiness,
  Sparkles,
  LifeBuoy,
  ChartNoAxesCombined,
  UserRound,
  ShieldCheck,
  Presentation,
  ContactRound,
  LogOut,
  ArrowRight,
} from 'lucide-react'
import { staff, creator, type Data } from '@/lib/read'
import { context, Logo, Avatar, Empty, Form, Field, useApp, type Payload, type Result, Modal } from './core'
import Landing, { Categories } from './Landing'
import { Community } from './Community'
import { Market, Detail, Storefront, Support } from './Market'
import { Profile, Home, Explore, Growth, Topic, PublicProfile } from './Member'
import { Studio, Admin } from './Manage'
import Hub from './Hub'
const nav = [
  ['home', 'Home', House],
  ['community', 'Community', Users],
  ['explore', 'Explore', Compass],
  ['mentors', 'Mentors', ContactRound],
  ['learn', 'Learn', GraduationCap],
  ['challenges', 'Challenges', Trophy],
  ['opportunities', 'Opportunities', BriefcaseBusiness],
  ['ai', 'AI Hub', Sparkles],
  ['support', 'Support', LifeBuoy],
  ['growth', 'My Growth', ChartNoAxesCombined],
  ['profile', 'Profile', UserRound],
  ['studio', 'Creator Studio', Presentation],
  ['admin', 'Admin', ShieldCheck],
] as const
function subscribe(fn: () => void) {
  function update() {
    window.scrollTo(0, 0)
    fn()
  }
  window.addEventListener('hashchange', update)
  return () => window.removeEventListener('hashchange', update)
}
function Login({ mode, close }: { mode: string; close: () => void }) {
  const { run, go, auth, d } = useApp()
  if (d.hosted)
    return (
      <Modal title="Try ASCEND" close={close}>
        <p>
          Explore as a fictional member. Changes are private to this browser for up to 24 hours. Ending the
          demo clears them. Use fictional details only.
        </p>
        <button
          className="primary"
          onClick={async () => {
            if (await run('demo', { handle: 'member' })) {
              close()
              if (mode === 'register') go('onboard')
            }
          }}
        >
          {mode === 'register' ? 'Personalise demo' : 'Continue as Aditya'}
        </button>
      </Modal>
    )
  const register = mode !== 'login'
  return (
    <Modal
      title={register ? (mode === 'creator' ? 'Become a founding creator' : 'Join ASCEND') : 'Sign in'}
      close={close}
    >
      <p>Local demo only. Use fictional information and a unique test password.</p>
      <Form
        button={register ? 'Create account' : 'Sign in'}
        submit={async (values) => {
          const r = await run(register ? 'register' : 'login', { ...values, adult: !!values.adult })
          if (r) {
            close()
            go(register ? (mode === 'creator' ? 'onboard/1' : 'onboard') : 'home')
          }
        }}
      >
        {register && <Field name="name" label="Display name" max={80} />}
        <Field name="handle" label="Username" placeholder="3–32 letters, numbers, _ or -" max={32} />
        <Field name="password" label="Password · 10+ characters" type="password" max={128} />
        {register && (
          <label className="row">
            <input type="checkbox" required name="adult" />
            I’m 18 or older and agree to local storage of my demo profile.
          </label>
        )}
      </Form>
      <button className="plain link" onClick={() => auth(register ? 'login' : 'register')}>
        {register ? 'Already a member? Sign in' : 'New here? Create an account'}
      </button>
      <hr />
      <strong>Use a fictional demo account</strong>
      <div className="row">
        {['member', 'creator', 'professional', 'moderator', 'admin'].map((handle) => (
          <button
            key={handle}
            className="capitalize"
            onClick={async () => {
              if (await run('demo', { handle })) {
                close()
                go(handle === 'member' ? 'home' : staff(handle) ? 'admin' : 'studio')
              }
            }}
          >
            {handle}
          </button>
        ))}
      </div>
    </Modal>
  )
}
function Content() {
  const { route, d, auth } = useApp()
  switch (route) {
    case 'topics':
      return <Categories all />
    case 'topic':
      return <Topic />
    case 'explore':
      return <Explore />
    case 'community':
    case 'thread':
      return <Community />
    case 'member':
      return <PublicProfile />
    case 'mentor':
      return <Storefront />
    case 'mentors':
    case 'learn':
    case 'challenges':
    case 'opportunities':
      return <Market />
    case 'item':
      return <Detail />
    case 'support':
      return <Support />
  }
  if (!d.me)
    return (
      <Empty>
        <button onClick={() => auth()}>
          {d.hosted ? 'Try demo' : 'Sign in'} to continue <ArrowRight />
        </button>
      </Empty>
    )
  if (!d.me.ready || route === 'onboard' || route === 'profile') return <Profile />
  if (route === 'home') return <Home />
  if (route === 'growth') return <Growth />
  if (route === 'ai') return <Hub />
  if (route === 'admin' && staff(d.me.role)) return <Admin />
  if (route === 'studio' && creator(d.me.role)) return <Studio />
  return <Empty>This page is unavailable for your account.</Empty>
}
export default function Shell({ initial }: { initial: Data }) {
  const [d, update] = useState(initial),
    [mode, setMode] = useState(''),
    [busy, setBusy] = useState(false)
  const [error, fail] = useState(''),
    [notice, tell] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => '',
  )
  const [route, param] = (hash || 'home').split('/'),
    id = Number(param) || 0
  function go(path: string) {
    location.hash = path
    window.scrollTo(0, 0)
  }
  function auth(m = 'login') {
    fail('')
    setMode(m)
  }
  async function run(action: string, payload: Payload = {}, message = ''): Promise<Result | undefined> {
    if (!d.me && !['demo', 'login', 'register'].includes(action)) {
      auth()
      return
    }
    if (busy) return
    setBusy(true)
    fail('')
    tell('')
    clearTimeout(timer.current)
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      })
      const json = await res.json()
      if (!res.ok) throw Error(json.error)
      if (json.data) update(json.data)
      tell(message)
      return json
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Unable to connect')
    } finally {
      setBusy(false)
      timer.current = setTimeout(() => {
        tell('')
        fail('')
      }, 5000)
    }
  }
  const links = nav.filter(([path]) =>
    path === 'studio' ? creator(d.me?.role) : path === 'admin' ? staff(d.me?.role) : true,
  )
  function link([path, title, Icon]: (typeof nav)[number]) {
    return (
      <a key={path} href={'#' + path} aria-current={route === path ? 'page' : undefined}>
        <Icon />
        {title}
      </a>
    )
  }
  return (
    <context.Provider value={{ route, id, d, go, auth, run, error, busy }}>
      {!d.me && route === 'home' ? (
        <Landing />
      ) : (
        <div className="workspace">
          <aside>
            <Logo />
            <nav>{links.map(link)}</nav>
            <div className="sideBottom">
              {d.me ? (
                <div className="between">
                  <a href="#profile" className="row">
                    <Avatar person={d.me} />
                    <span>
                      {d.me.name}
                      <small>{d.me.role}</small>
                    </span>
                  </a>
                  <button
                    className="icon"
                    aria-label={d.hosted ? 'End demo' : 'Sign out'}
                    onClick={async () => {
                      if (await run('logout')) go('home')
                    }}
                  >
                    <LogOut />
                  </button>
                </div>
              ) : (
                <button className="primary" onClick={() => auth()}>
                  {d.hosted ? 'Try demo' : 'Sign in'}
                </button>
              )}
            </div>
          </aside>
          <div className="mainarea">
            <div className="topbar between">
              <div className="mobile">
                <Logo />
              </div>
              <small>
                {d.hosted ? 'Private demo · 24h · Fictional data' : 'Local demo · Fictional data'}
              </small>
              {d.me ? (
                <a href="#profile" aria-label="My profile">
                  <Avatar person={d.me} />
                </a>
              ) : (
                <button onClick={() => auth()}>{d.hosted ? 'Try demo' : 'Sign in'}</button>
              )}
            </div>
            <main className="stack" key={hash + d.me?.id}>
              {d.me?.status === 'Warned' && (
                <p role="alert">A moderator has warned your account. Review the guidelines in Community.</p>
              )}
              <Content />
            </main>
          </div>
          <nav className="bottom">
            {links
              .filter(([p]) => ['home', 'community', 'explore', 'growth', 'profile'].includes(p))
              .map(link)}
          </nav>
        </div>
      )}
      {mode && (
        <Login
          key={mode}
          mode={mode}
          close={() => {
            fail('')
            setMode('')
          }}
        />
      )}
      {(notice || error || busy) && (
        <div className="toast" role={error ? 'alert' : 'status'}>
          {error || notice || 'Working…'}
        </div>
      )}
    </context.Provider>
  )
}

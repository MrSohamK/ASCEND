import { useState } from 'react'
import { Sparkles, Send, Trash2 } from 'lucide-react'
import { assistants } from '@/lib/assistants'
import { useApp, Empty } from './core'
export default function Hub() {
  const { d, run, busy } = useApp()
  const [domain, set] = useState(0),
    [prompt, write] = useState(''),
    [consent, allow] = useState(false)
  const [messages, record] = useState<{ prompt: string; answer: string; live: boolean }[]>([])
  const [title, purpose, question, , limit] = assistants[domain]
  const eligible = d.live && domain !== 7 && prompt === question
  function clear() {
    write('')
    allow(false)
    record([])
  }
  if (!d.settings['AI Hub']) return <Empty>AI Hub is paused.</Empty>
  return (
    <>
      <h1>AI Hub</h1>
      <p>
        Try a guided example. Replies are scripted by default and may be inaccurate. Keep private information
        out of chat. No medical advice or crisis support.{' '}
        <a href="#support" className="link">
          Get support
        </a>
      </p>
      <div className="row tabs">
        {assistants.map(([name], i) => (
          <button
            key={name}
            disabled={busy}
            aria-pressed={domain === i}
            onClick={() => {
              if (domain !== i) {
                clear()
                set(i)
              }
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="card stack">
        <div className="between">
          <h2 className="row">
            <Sparkles />
            {title}
          </h2>
          <button disabled={busy} onClick={clear}>
            <Trash2 />
            Clear & start over
          </button>
        </div>
        <p>
          {purpose}. {limit}
        </p>
        <div className="stack" aria-live="polite">
          {messages.map((m, i) => (
            <div className="stack" key={i}>
              <div className="bubble question">{m.prompt}</div>
              <div className="bubble">
                <small>{m.live ? 'Gemini · sample answer' : 'Scripted example'}</small>
                <p>{m.answer}</p>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => {
            write(question)
            allow(false)
          }}
        >
          {question}
        </button>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault()
            const r = await run('chat', { domain, prompt, consent: eligible && consent })
            if (r?.answer) {
              record([...messages, { prompt, answer: r.answer, live: !!r.live }])
              write('')
              allow(false)
            }
          }}
        >
          <textarea
            aria-label="Message"
            value={prompt}
            disabled={busy}
            required
            maxLength={700}
            placeholder="Write a practice prompt…"
            onChange={(e) => {
              write(e.target.value)
              allow(false)
            }}
          />
          {eligible && (
            <label className="row">
              <input type="checkbox" checked={consent} onChange={(e) => allow(e.target.checked)} />
              Send this preset question to Gemini for one live response. Provider retention terms may apply.
            </label>
          )}
          <div className="between">
            <small>Cleared when you leave or switch assistants.</small>
            <button className="primary" disabled={busy || !prompt.trim()}>
              <Send />
              Send
            </button>
          </div>
        </form>
        {domain === 7 && (
          <a className="link" href="#explore">
            Browse ASCEND resources →
          </a>
        )}
      </div>
    </>
  )
}

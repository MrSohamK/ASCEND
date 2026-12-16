import { useState } from 'react'
import { MessageCircle, Plus, Heart, HandHeart, ThumbsUp, ChevronRight } from 'lucide-react'
import {
  useApp,
  Tools,
  Avatar,
  Empty,
  when,
  Field,
  Form,
  Category,
  Modal,
  useFilters,
  TopicIcon,
} from './core'
import type { Entry, Post } from '@/lib/read'
export function Join({ id }: { id: number }) {
  const { d, run } = useApp(),
    joined = d.joined.includes(id)
  if (!d.settings.Community || !d.topics.find((t) => t.id === id)?.enabled) return null
  return (
    <button
      aria-pressed={joined}
      className={joined ? '' : 'primary'}
      onClick={() => run('join', { id }, joined ? 'Left community' : 'Joined community')}
    >
      {joined ? 'Leave community' : 'Join community'}
    </button>
  )
}
function Author({ entry }: { entry: Entry }) {
  const { d } = useApp(),
    p = d.profiles.find((v) => v.id === entry.author)
  return (
    <div className="row byline">
      <Avatar person={p} />
      <div>
        {p ? <a href={'#member/' + p.id}>{p.name}</a> : entry.author ? 'Former member' : 'Anonymous'}
        <small>{when(entry.created)}</small>
      </div>
    </div>
  )
}
function Anonymous() {
  return (
    <div className="stack tight">
      <label className="row">
        <input type="checkbox" name="anonymous" />
        Post anonymously
      </label>
      <small>
        Your name stays off this post. The demo database keeps a private author record. Avoid identifying
        details.
      </small>
    </div>
  )
}
export function Compose({
  category,
  challenge,
  post,
  close,
}: {
  category: number
  challenge?: number
  post?: Post
  close: () => void
}) {
  const { run, d } = useApp()
  return (
    <Modal title={post ? 'Edit post' : 'New post'} close={close}>
      <small>
        {d.hosted ? 'Only visible in your demo.' : 'Visible to anyone in this local demo, including guests.'}{' '}
        Use fictional examples. Keep advice respectful and non-clinical.
      </small>
      <Form
        button={post ? 'Update post' : 'Publish post'}
        submit={async (f) => {
          if (
            await run(
              post ? 'editPost' : 'post',
              { ...f, id: post?.id, category: f.category || category, challenge, anonymous: !!f.anonymous },
              post ? 'Post updated' : 'Post published',
            )
          )
            close()
        }}
      >
        {!post && !challenge && <Category value={category || 1} />}
        <Field name="title" label="Title" value={post?.title} />
        <Field name="body" label="What would you like to share?" value={post?.body} multi />
        {!post && <Anonymous />}
      </Form>
    </Modal>
  )
}
export function Thread({ post: p, full = false }: { post: Post; full?: boolean }) {
  const { run, d, go } = useApp(),
    [edit, setEdit] = useState(false),
    [reply, setReply] = useState(0),
    [reset, setReset] = useState(0)
  const comments = d.comments.filter((c) => c.post === p.id)
  const link = '#thread/' + p.id
  return (
    <article className="card stack thread">
      <div className="between">
        <Author entry={p} />
        <Tools kind="post" id={p.id} />
      </div>
      <div className="stack tight">
        <a className="link" href={'#community/' + p.category}>
          {d.topics.find((t) => t.id === p.category)?.name}
        </a>
        <h3>
          <a href={link}>{p.title}</a>
        </h3>
        <p className="copy">{p.body}</p>
      </div>
      <div className="row reactions">
        {(
          [
            ['Helpful', ThumbsUp],
            ['I Relate', Heart],
            ['Here for You', HandHeart],
          ] as const
        ).map(([kind, Icon]) => {
          const r = d.reactions.find((r) => r.post === p.id && r.kind === kind)
          return (
            <button
              key={kind}
              className={r?.mine ? 'active' : ''}
              aria-pressed={!!r?.mine}
              onClick={() => run('reaction', { id: p.id, kind })}
            >
              <Icon />
              {kind} {r?.n || ''}
            </button>
          )
        })}
        <a href={link} className="row tight">
          <MessageCircle /> {comments.length} {comments.length === 1 ? 'reply' : 'replies'}
        </a>
      </div>
      {!!p.mine && (
        <div className="row">
          <button onClick={() => setEdit(true)}>Edit</button>
          <button
            className="danger"
            onClick={async () => {
              if (
                confirm('Delete this post and all its replies?') &&
                (await run('removePost', { id: p.id }, 'Post deleted')) &&
                full
              )
                go('community')
            }}
          >
            Delete
          </button>
        </div>
      )}
      {edit && <Compose category={p.category} post={p} close={() => setEdit(false)} />}
      {full && (
        <>
          <hr />
          <h3>Discussion</h3>
          {comments.map((c) => (
            <div className={'stack tight comment ' + (c.parent ? 'reply' : '')} key={c.id}>
              {c.parent && (
                <small>
                  Reply to “
                  {comments.find((x) => x.id === c.parent)?.body.slice(0, 60) || 'Unavailable reply'}”
                </small>
              )}
              <div className="between">
                <Author entry={c} />
                <Tools kind="comment" id={c.id} reportOnly />
              </div>
              <p className="copy">{c.body}</p>
              <button
                className="plain link"
                onClick={() => {
                  setReply(c.id)
                  document.querySelector<HTMLTextAreaElement>('#respond textarea')?.focus()
                }}
              >
                Reply
              </button>
            </div>
          ))}
          <div id="respond" key={reset}>
            {!!reply && (
              <div className="between">
                <small>Replying to “{comments.find((c) => c.id === reply)?.body.slice(0, 60)}”</small>
                <button onClick={() => setReply(0)}>Cancel</button>
              </div>
            )}
            <Form
              button="Add reply"
              submit={async (f) => {
                if (
                  await run(
                    'comment',
                    { ...f, id: p.id, parent: reply || undefined, anonymous: !!f.anonymous },
                    'Reply added',
                  )
                ) {
                  setReply(0)
                  setReset(reset + 1)
                }
              }}
            >
              <Field label="Your reply" name="body" multi />
              <Anonymous />
            </Form>
          </div>
        </>
      )}
    </article>
  )
}
export function Community() {
  const { d, route, id, auth } = useApp(),
    { category, filters, match } = useFilters()
  const [sort, order] = useState('Latest'),
    [open, show] = useState(false)
  if (!d.settings.Community) return <Empty>Community is paused.</Empty>
  if (route === 'thread') {
    const p = d.posts.find((x) => x.id === id)
    return p ? (
      <>
        <a className="link" href={'#community/' + p.category}>
          ← Community
        </a>
        <Thread post={p} full />
      </>
    ) : (
      <Empty>Post unavailable</Empty>
    )
  }
  const t = d.topics.find((x) => x.id === category)
  const score = (p: Post) =>
    sort === 'Helpful'
      ? d.reactions.find((x) => x.post === p.id && x.kind === 'Helpful')?.n || 0
      : Number(d.interests.includes(p.category)) + Number(d.joined.includes(p.category))
  const posts = d.posts.filter(
    (p) => (sort !== 'Joined' || d.joined.includes(p.category)) && match(p.title + ' ' + p.body, p.category),
  )
  if (sort === 'Helpful' || sort === 'Relevant') posts.sort((a, b) => score(b) - score(a))
  return (
    <>
      <div className="between">
        <h1>Community</h1>
        <button className="primary" onClick={() => (d.me ? show(true) : auth())}>
          <Plus />
          New post
        </button>
      </div>
      <details className="card">
        <summary>Community guidelines</summary>
        <p>
          Listen first. Respect consent, privacy and different backgrounds. No harassment, hate, shaming, spam
          or medical instructions. Report harmful posts in the local demo. This demo has no live moderators.{' '}
          <a className="link" href="#support">
            Find support
          </a>
        </p>
      </details>
      <div className="between">
        {filters}
        <select aria-label="Sort discussions" value={sort} onChange={(e) => order(e.target.value)}>
          {['Latest', 'Helpful', 'Relevant', 'Joined'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {t && (
        <div className="card between">
          <div className="stack tight">
            <h3>{t.name}</h3>
            <p>{t.description}</p>
          </div>
          {t.enabled ? <Join id={t.id} /> : <small>Paused</small>}
        </div>
      )}
      <div className="split">
        <div className="stack">
          {posts.map((p) => (
            <Thread key={p.id} post={p} />
          ))}
          {!posts.length && <Empty>Nothing here yet. Try another space or start a discussion.</Empty>}
        </div>
        <div className="card stack spaces">
          <h3>Find a community</h3>
          {d.topics
            .filter((x) => x.enabled)
            .map((c) => (
              <a className="row" href={'#community/' + c.id} key={c.id}>
                <TopicIcon id={c.id} />
                {c.name}
                <ChevronRight className="push" />
              </a>
            ))}
        </div>
      </div>
      {open && <Compose category={category} close={() => show(false)} />}
    </>
  )
}

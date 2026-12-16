import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Play, Menu, X } from 'lucide-react'
import { useApp, Logo, art, TopicIcon, Heading } from './core'
import { Mentor, Cards } from './Market'
import { Thread } from './Community'
export function Categories({ all = false }: { all?: boolean }) {
  const { d } = useApp(),
    container = useRef<HTMLDivElement>(null)
  function move(direction: number) {
    const el = container.current!
    const end = el.scrollWidth - el.clientWidth
    el.scrollTo({
      left:
        direction < 0 && el.scrollLeft < 2
          ? end
          : direction > 0 && el.scrollLeft >= end - 2
            ? 0
            : el.scrollLeft + direction * (el.firstElementChild!.clientWidth + 16),
    })
  }
  return (
    <section>
      <div className="between heading">
        <h2>Explore by interest</h2>
        {!all && (
          <div className="row">
            <a href="#topics" className="link">
              View all
            </a>
            <button className="circle" aria-label="Previous interests" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <button className="circle" aria-label="Next interests" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className={all ? 'gridCards topics' : 'rail'} ref={container}>
        {d.topics.map((t) => (
          <a key={t.id} className="topic" href={'#topic/' + t.id} style={{ backgroundImage: art(t.id) }}>
            <TopicIcon id={t.id} />
            <span>{t.name}</span>
            <ArrowUpRight />
          </a>
        ))}
      </div>
    </section>
  )
}
export default function Landing() {
  const { auth, d, run, go } = useApp()
  const [open, set] = useState(false),
    [dropdown, drop] = useState(false)
  return (
    <div className="landing">
      <header>
        <div className="wrap between">
          <Logo />
          <nav className={open ? 'expanded' : ''}>
            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) drop(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') drop(false)
              }}
            >
              <button className="plain" aria-expanded={dropdown} onClick={() => drop(!dropdown)}>
                Explore <ChevronDown size={15} />
              </button>
              {dropdown && (
                <div className="pop stack">
                  {[
                    ['explore', 'Explore all'],
                    ['topics', 'Growth categories'],
                    ['opportunities', 'Opportunities'],
                    ['ai', 'AI Hub'],
                    ['support', 'Support & care'],
                  ].map(([path, label]) => (
                    <a href={'#' + path} key={path}>
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <a href="#community">Community</a>
            <a href="#mentors">Mentors</a>
            <a href="#learn">Courses</a>
            <a href="#challenges">Challenges</a>
          </nav>
          <div className="row">
            <button className="plain" onClick={() => auth()}>
              {d.hosted ? 'Try demo' : 'Sign in'}
            </button>
            <button className="primary" onClick={() => auth('register')}>
              Get started <ArrowRight />
            </button>
            <button className="icon mobile" aria-label="Toggle navigation" onClick={() => set(!open)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="kicker">
              <i /> A growth platform for men
            </div>
            <h1>
              Men helping
              <br />
              <span>men.</span>
            </h1>
            <p>Every aspect of your growth. One ecosystem.</p>
            <div className="row">
              <button className="primary" onClick={() => auth('register')}>
                {d.hosted ? 'Get started' : 'Join for free'} <ArrowRight />
              </button>
              <button
                className="secondary"
                onClick={async () => {
                  if (await run('demo', { handle: 'member' })) go('home')
                }}
              >
                <Play size={16} /> Explore demo
              </button>
            </div>
            {d.hosted ? (
              <a className="creator plain" href="#mentors">
                Browse mentors <ArrowUpRight />
              </a>
            ) : (
              <button className="creator plain" onClick={() => auth('creator')}>
                Become a founding creator <ArrowUpRight />
              </button>
            )}
          </div>
        </section>
        <div className="wrap stack sections">
          <Categories />
          <section>
            <Heading href="mentors">Meet your mentors</Heading>
            <p>Discover fictional mentors and sample sessions in the demo.</p>
            <div className="gridCards">
              {d.experts
                .filter((e) => !e.credential)
                .slice(0, 3)
                .map((e) => (
                  <Mentor key={e.id} person={e} />
                ))}
            </div>
          </section>
          <section>
            <Heading href="learn">Learn by doing</Heading>
            <Cards items={d.items.filter((l) => l.kind === 'Course').slice(0, 3)} />
          </section>
          {d.posts.length > 0 && (
            <section>
              <Heading href="community">Inside the community</Heading>
              <div className="stack">
                {d.posts.slice(0, 2).map((p) => (
                  <Thread key={p.id} post={p} />
                ))}
              </div>
            </section>
          )}
          <section className="gridCards">
            <div className="card stack">
              <h2>Grow alongside other men</h2>
              <p>Find your community, learn from a mentor and share the lessons you pick up along the way.</p>
              <button className="primary" onClick={() => auth('register')}>
                {d.hosted ? 'Personalise demo' : 'Become a founding member'} <ArrowRight />
              </button>
            </div>
            <div className="card stack">
              <h2>Share what you know</h2>
              <p>
                Apply to run a challenge, teach a course or offer free and paid guidance on your own terms.
              </p>
              {d.hosted ? (
                <small>Creator applications are closed in this preview.</small>
              ) : (
                <button onClick={() => auth('creator')}>
                  Become a founding creator <ArrowUpRight />
                </button>
              )}
            </div>
          </section>
          <footer className="between">
            <Logo />
            <small>Demo · All profiles and listings are fictional</small>
            <a href="#support">Support & care</a>
          </footer>
        </div>
      </main>
    </div>
  )
}

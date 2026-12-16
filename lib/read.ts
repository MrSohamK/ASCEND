import type { DB } from './db'
export type Profile = {
  id: number
  name: string
  face: number | null
  background: string
  contribution: string
}
type Viewer = Profile & {
  role: string
  status: string
  location: string
  needs: string
  ready: number
  custom: number
}
export type Expert = Profile & {
  category: number
  title: string
  experience: string
  tags: string
  credential: string | null
}
export type Item = {
  id: number
  kind: string
  title: string
  body: string
  owner: number
  category: number
  price: number
  duration: number
  link: string
  status: string
}
export type Entry = { id: number; author: number | null; body: string; created: number }
export type Post = Entry & { title: string; category: number; challenge: number | null; mine: number }
type Target = { kind: string; target: number }
type Step = {
  id: number
  item: number
  section: string
  title: string
  body: string | null
  video: string | null
  sample: number
  done: number
}
export const staff = (role?: string) => role === 'moderator' || role === 'admin'
export const creator = (role?: string) => role === 'creator' || role === 'professional'
export function viewer(db: DB, id: number) {
  return db.one<Viewer>(
    "SELECT p.*,role,status,location,needs,ready,password IS NOT NULL custom FROM users u JOIN profiles p USING(id) WHERE id=? AND status!='Suspended'",
    id,
  )
}
export function snapshot(db: DB, id: number, session = '') {
  const me = viewer(db, id) ?? null
  id = me?.id ?? 0
  const admin = me?.role === 'admin',
    mod = staff(me?.role)
  const { all } = db
  const settings = Object.fromEntries(
    all<{ name: string; value: number }>('SELECT * FROM settings').map((x) => [x.name, x.value]),
  ) as Record<string, number>
  const visible =
    "SELECT l.id FROM items l JOIN users u ON u.id=l.owner WHERE (l.status='Approved' AND u.status!='Suspended') OR l.owner=? OR ?"
  const args = [id, Number(admin)]
  const ids = (query: string) => all<{ id: number }>(query, id).map((x) => x.id)
  return {
    me,
    settings,
    hosted: false,
    live: !!process.env.GEMINI_API_KEY,
    topics: all<{ id: number; name: string; description: string; enabled: number }>(
      'SELECT c.*,m.description FROM categories c JOIN communities m USING(id) ORDER BY id',
    ),
    profiles: all<Profile>("SELECT p.* FROM profiles p JOIN users USING(id) WHERE status!='Suspended'"),
    experts: all<Expert>(
      "SELECT p.*,e.category,e.title,e.experience,e.tags,c.status credential FROM experts e JOIN profiles p USING(id) JOIN users u USING(id) LEFT JOIN credentials c ON c.user=e.id WHERE u.status!='Suspended'",
    ),
    items: all<Item>(`SELECT * FROM items WHERE id IN (${visible})`, ...args),
    slots: all<{ id: number; item: number; starts: number }>(
      `SELECT s.* FROM slots s JOIN items l ON l.id=s.item WHERE item IN (${visible}) AND starts>?
 AND (SELECT count(*) FROM bookings WHERE slot=s.id AND status!='Cancelled')<CASE WHEN l.kind='Workshop' THEN 12 ELSE 1 END
 AND NOT EXISTS(SELECT 1 FROM bookings WHERE slot=s.id AND status!='Cancelled' AND user=?) ORDER BY starts`,
      ...args,
      Date.now(),
      id,
    ),
    reviews: all<{ item: number; stars: number; body: string }>(
      "SELECT item,stars,body FROM reviews JOIN bookings b ON b.id=booking JOIN slots s ON s.id=b.slot WHERE b.status='Completed'",
    ),
    interests: ids('SELECT category id FROM interests WHERE user=?'),
    joined: ids('SELECT category id FROM memberships WHERE user=?'),
    goals: all<{ id: number; title: string; done: number }>(
      'SELECT id,title,done FROM goals WHERE user=?',
      id,
    ),
    saved: all<Target>('SELECT kind,target FROM saved WHERE user=?', id),
    posts: settings.Community
      ? all<Post>(
          `SELECT p.*,CASE WHEN a.anonymous=0 THEN a.user END author,(a.user=? AND (a.session IS NULL OR a.session=?)) mine FROM posts p JOIN authors a ON a.post=p.id JOIN categories c ON c.id=p.category WHERE c.enabled=1 AND p.hidden=0 ORDER BY p.created DESC`,
          id,
          session,
        )
      : [],
    comments: settings.Community
      ? all<Entry & { post: number; parent: number | null }>(
          `SELECT r.*,CASE WHEN a.anonymous=0 THEN a.user END author FROM comments r JOIN comment_authors a ON a.comment=r.id JOIN posts p ON p.id=r.post JOIN categories c ON c.id=p.category WHERE c.enabled=1 AND p.hidden=0 AND r.hidden=0 ORDER BY r.created`,
        )
      : [],
    reactions: settings.Community
      ? all<{ post: number; kind: string; n: number; mine: number }>(
          'SELECT post,kind,count(*) n,max(user=?) mine FROM reactions JOIN posts ON id=post WHERE hidden=0 GROUP BY post,kind',
          id,
        )
      : [],
    enrolled: ids('SELECT item id FROM enrolments WHERE user=?'),
    steps: all<Step>(
      `WITH access AS (SELECT s.*,m.item,m.title section,s.sample OR l.owner=? OR ? OR EXISTS(SELECT 1 FROM enrolments WHERE user=? AND item=m.item) allowed FROM steps s JOIN modules m ON m.id=s.module JOIN items l ON l.id=m.item WHERE m.item IN (${visible}))
 SELECT id,item,section,title,CASE WHEN allowed THEN body END body,CASE WHEN allowed THEN video END video,sample,
 EXISTS(SELECT 1 FROM progress p WHERE p.user=? AND step=access.id) done FROM access ORDER BY item,module,id`,
      ...args,
      id,
      ...args,
      id,
    ),
    bookings: all<{
      id: number
      item: number
      starts: number
      status: string
      amount: number
      fee: number
      guest: string
      mine: number
      reviewed: number
    }>(
      `SELECT b.id,s.item,s.starts,b.status,b.amount,b.fee,p.name guest,b.user=? mine,r.booking IS NOT NULL reviewed FROM bookings b JOIN profiles p ON p.id=b.user JOIN slots s ON s.id=b.slot JOIN items l ON l.id=s.item LEFT JOIN reviews r ON r.booking=b.id WHERE b.user=? OR l.owner=? ORDER BY s.starts`,
      id,
      id,
      id,
    ),
    sales: all<{ title: string; amount: number; fee: number }>(
      'SELECT title,amount,fee FROM enrolments JOIN items ON id=item WHERE owner=?',
      id,
    ),
    applications: all<{ user: number; kind: string; pitch: string; status: string }>(
      'SELECT * FROM applications WHERE user=? OR ?',
      ...args,
    ),
    accounts: admin
      ? all<{ id: number; role: string; status: string }>('SELECT id,role,status FROM users')
      : [],
    reports: mod
      ? all<
          Target & { id: number; reason: string; status: string; content: string }
        >(`SELECT id,kind,target,reason,status,CASE kind
 WHEN 'post' THEN (SELECT title||' · '||body FROM posts WHERE id=target)
 WHEN 'comment' THEN (SELECT body FROM comments WHERE id=target)
 WHEN 'expert' THEN (SELECT title||' · '||experience FROM experts WHERE id=target)
 ELSE (SELECT title||' · '||body FROM items WHERE id=target) END content FROM reports ORDER BY id DESC`)
      : [],
    audit: mod
      ? all<{ id: number; actor: number; action: string; target: number; state: string; created: number }>(
          'SELECT * FROM audit ORDER BY id DESC LIMIT 100',
        )
      : [],
  }
}
export type Data = ReturnType<typeof snapshot>

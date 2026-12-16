import { cookies } from 'next/headers'
import { cookie, hash, identify } from '@/lib/auth'
import { database, hosted } from '@/lib/db'
import { snapshot } from '@/lib/read'
import { preview, previewCookie } from '@/lib/preview'
import Shell from '@/ui/Shell'
export default async function Page() {
  const jar = await cookies()
  if (hosted()) return <Shell initial={structuredClone(preview(jar.get(previewCookie)?.value).data)} />
  const token = jar.get(cookie)?.value ?? ''
  const db = database()
  return <Shell initial={structuredClone(snapshot(db, identify(db, token), hash(token)))} />
}

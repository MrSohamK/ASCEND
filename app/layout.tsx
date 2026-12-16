import '@fontsource-variable/inter/index.css'
import './globals.css'
export const metadata = {
  title: 'ASCEND — Men helping men.',
  description: 'Every aspect of your growth. One ecosystem.',
  robots: { index: false, follow: false },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

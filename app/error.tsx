'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap stack py-20">
      <h1>ASCEND couldn’t load this page.</h1>
      <p>Please reload the page or open a fresh browser session.</p>
      <button className="primary" onClick={() => reset()}>
        Try again
      </button>
    </main>
  )
}

'use client'

import { useEffect } from 'react'
import { reportError } from '@/lib/errors'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    reportError('app-global-error-boundary', error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <h1>Something went wrong</h1>
            <p>The application failed to load. The error has been reported.</p>
            <button onClick={reset}>Try again</button>
          </div>
        </div>
      </body>
    </html>
  )
}

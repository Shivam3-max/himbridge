'use client';

import { useEffect } from 'react';
import { reloadIfStale } from '@/lib/stale-deploy';

/**
 * Last-resort error screen for failures outside a page's content (e.g. in the header). Replaces the whole layout,
 * so it is self-contained. A page opened before the latest deploy is reloaded once instead of showing this.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (reloadIfStale(error)) return;
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', color: '#122744', textAlign: 'center', padding: '80px 20px' }}>
        <h1 style={{ fontSize: '1.6rem' }}>Something went wrong</h1>
        <p style={{ color: '#5b6477' }}>Please reload the page. If it keeps happening, contact the Himbridge help desk.</p>
        {error.digest && <p style={{ fontSize: '.75rem', color: '#5b6477' }}>Ref: {error.digest}</p>}
        <p style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
          <button type="button" onClick={() => window.location.reload()} style={btn}>
            Reload page
          </button>
          <button type="button" onClick={reset} style={{ ...btn, background: '#fff', color: '#122744' }}>
            Try again
          </button>
        </p>
      </body>
    </html>
  );
}

const btn = {
  padding: '10px 18px',
  border: '1px solid #122744',
  background: '#122744',
  color: '#fff',
  borderRadius: 6,
  cursor: 'pointer',
  font: 'inherit',
} as const;

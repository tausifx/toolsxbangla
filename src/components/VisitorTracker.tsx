'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTracked = useRef('');

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (lastTracked.current === pathname) return;
    lastTracked.current = pathname;

    // Track once per browser session to stay within Vercel Free Plan limits
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('tx_session_tracked')) {
        return;
      }
      sessionStorage.setItem('tx_session_tracked', '1');
    } catch {
      // ignore storage errors in private mode
    }

    const payload = JSON.stringify({
      path: pathname,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
    });

    // Fire-and-forget non-blocking tracking after render
    const timer = setTimeout(() => {
      try {
        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
          const blob = new Blob([payload], { type: 'application/json' });
          navigator.sendBeacon('/api/analytics/visit', blob);
        } else {
          fetch('/api/analytics/visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        // never interrupt user experience
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}

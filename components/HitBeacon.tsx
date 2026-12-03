'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Counts one page view on our own server (/api/hit). No cookie, no identifier, no third party. */
export function HitBeacon() {
  const path = usePathname()
  useEffect(() => {
    const body = JSON.stringify({ path })
    try {
      if (!navigator.sendBeacon?.('/api/hit', new Blob([body], { type: 'application/json' }))) {
        void fetch('/api/hit', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } })
      }
    } catch {
      // Counting is best effort.
    }
  }, [path])
  return null
}

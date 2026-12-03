'use client'

import { useSyncExternalStore } from 'react'
import { variantFor } from '@/lib/museum/anomalies'

// One visit = one page load of this exhibit. The counter lives in localStorage,
// and the value is computed once per mount so it does not change mid-visit.
const visits = new Map<string, number>()
function visitNumber(slug: string): number {
  const cached = visits.get(slug)
  if (cached !== undefined) return cached
  const key = `mnemo:visits:${slug}`
  let n = 0
  try {
    n = Number(localStorage.getItem(key)) || 0
    localStorage.setItem(key, String(n + 1))
  } catch {
    n = Math.floor(Math.random() * 3)
  }
  visits.set(slug, n)
  return n
}

const noop = () => () => {}

/** Anomaly "legende-changeante": the caption is never the same twice. Without JS, the first variant. */
export function ShiftingCaption({ id, slug, variants }: { id: string; slug: string; variants: string[] }) {
  const index = useSyncExternalStore(
    noop,
    () => variantFor(visitNumber(slug), variants.length),
    () => 0,
  )
  return <span data-anomaly={id}>{variants[index]}</span>
}

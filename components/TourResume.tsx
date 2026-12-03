'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { parseProgress, resumable, stepHref, TOURS_KEY } from '@/lib/museum/tourProgress'

const noop = () => () => {}
const read = () => {
  try {
    return localStorage.getItem(TOURS_KEY)
  } catch {
    return null
  }
}
const onServer = () => null

/** "Reprendre" link for the most recent unfinished tour. Needs JS; renders nothing otherwise. */
export function TourResume({ titles }: { titles: Record<string, string> }) {
  const stored = useSyncExternalStore(noop, read, onServer)
  if (!stored) return null
  let open
  try {
    open = resumable(parseProgress(JSON.parse(stored)))
  } catch {
    return null
  }
  if (!open || !titles[open.tour]) return null
  return (
    <p className="rounded-lg border-2 border-sun bg-panel p-4">
      Vous aviez commencé « {titles[open.tour]} ».{' '}
      <Link href={stepHref(open.tour, open.step)} className="font-bold">
        Reprendre à l&apos;étape {open.step} sur {open.total}
      </Link>
    </p>
  )
}

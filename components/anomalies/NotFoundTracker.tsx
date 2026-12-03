'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { emit } from '@/lib/events'

/** Tells the mascot that the visitor walked into a room that does not exist. Renders nothing. */
export function NotFoundTracker() {
  const path = usePathname()
  useEffect(() => {
    emit({ type: 'not-found', path })
  }, [path])
  return null
}

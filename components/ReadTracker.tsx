'use client'

import { useEffect, useRef } from 'react'
import { emit } from '@/lib/events'

/** Emits view-exhibit on mount and exhibit-read once the end of the article is on screen. */
export function ReadTracker({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    emit({ type: 'view-exhibit', slug })
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        emit({ type: 'exhibit-read', slug })
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [slug])

  return <div ref={ref} aria-hidden="true" className="h-px" />
}

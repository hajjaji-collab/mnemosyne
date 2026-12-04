'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { emit, on } from '@/lib/events'
import { flags } from '@/lib/flags'
import { LOW, readIntegrity, restoreIntegrity } from '@/lib/museum/integrity'
import { Restoring } from './Restoring'

type Props = {
  slug: string
  src: string
  alt: string
  priority?: boolean
  sizes?: string
  caption?: ReactNode
  /** False when the image file is missing: shows the restoration placeholder. */
  available?: boolean
}

const DECAY_TICK = 60_000
const onServer = () => null

/**
 * Exhibit image frame. Only the image fades, never the text around it.
 * Without JS (or with the `fading` flag off, or "Mémoire stable") the image stays fully clear.
 */
export function MemoryFrame({
  slug,
  src,
  alt,
  priority,
  sizes = '(min-width: 960px) 680px, 100vw',
  caption,
  available = true,
}: Props) {
  const subscribe = useCallback(
    (changed: () => void) => {
      const off = on((e) => {
        const mine = (e.type === 'exhibit-read' || e.type === 'exhibit-listened') && e.slug === slug
        // A tour step page shows exactly one exhibit: completing the step restores it.
        if (mine || e.type === 'tour-step') {
          restoreIntegrity(slug)
          changed()
        }
      })
      const timer = setInterval(changed, DECAY_TICK)
      return () => {
        off()
        clearInterval(timer)
      }
    },
    [slug],
  )
  const getSnapshot = useCallback(() => (flags.fading ? readIntegrity(slug) : null), [slug])
  const integrity = useSyncExternalStore(subscribe, getSnapshot, onServer)

  // Tell the mascot when a memory on screen is about to vanish (once per page view).
  const ref = useRef<HTMLElement>(null)
  const warned = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (integrity === null || integrity >= LOW || warned.current || !el || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting) && !warned.current) {
        warned.current = true
        emit({ type: 'memory-low', slug, integrity })
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [integrity, slug])

  const fading = integrity !== null
  return (
    <figure
      ref={ref}
      className="memory-frame m-0 grid gap-2"
      data-fading={fading ? (integrity < 50 ? 'low' : 'on') : undefined}
      style={fading ? ({ '--integrity': integrity } as CSSProperties) : undefined}
    >
      <div className="frame">
        <div className="frame-mat">
          <div className="memory-frame-image">
            {available ? (
              <Image src={src} alt={alt} width={1200} height={750} priority={priority} sizes={sizes} className="h-auto w-full" />
            ) : (
              <Restoring alt={alt} />
            )}
          </div>
        </div>
      </div>
      {(fading || caption) && (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted">
          {caption && <span>{caption}</span>}
          {fading && (
            <span className="memory-label font-bold">
              <span aria-hidden="true">⧗ </span>
              <span className="memory-label-value">Mémoire : {integrity} %</span>
              <span className="memory-label-stable">Mémoire : stable</span>
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

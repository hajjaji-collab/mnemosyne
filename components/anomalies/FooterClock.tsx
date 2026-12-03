'use client'

import { usePathname } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}
const second = () => Math.floor(Date.now() / 1000) * 1000
const onServer = () => null

const format = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

type Props = {
  /** Path prefix where time runs backwards (the Cabinet des curiosités). */
  reverseIn?: string
  /** Anomaly id from the registry; absent when the `anomalies` flag is off. */
  anomaly?: string
}

/** Paris time in the footer. In one room, it runs backwards (anomaly "horloge-inversee"). Needs JS. */
export function FooterClock({ reverseIn, anomaly }: Props) {
  const pathname = usePathname()
  const now = useSyncExternalStore(subscribe, second, onServer)
  const reversed = !!anomaly && !!reverseIn && (pathname === reverseIn || pathname.startsWith(`${reverseIn}/`))

  // Time runs backwards from the moment the visitor walked into the room.
  // (Adjusting state while rendering is React's pattern for "reset when a prop changes".)
  const [entered, setEntered] = useState<{ path: string; at: number } | null>(null)
  if (now !== null && entered?.path !== pathname) setEntered({ path: pathname, at: now })
  if (now === null) return null
  const shown = reversed && entered ? 2 * entered.at - now : now

  return (
    <p className="text-muted" data-anomaly={reversed ? anomaly : undefined}>
      Heure de Paris : <time className="tabular-nums">{format.format(new Date(shown))}</time>
    </p>
  )
}

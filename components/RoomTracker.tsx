'use client'

import { useEffect } from 'react'
import { emit } from '@/lib/events'

/** Emits enter-room when a room page opens. Renders nothing. */
export function RoomTracker({ room }: { room: string }) {
  useEffect(() => {
    emit({ type: 'enter-room', room })
  }, [room])
  return null
}

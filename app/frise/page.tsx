import { Timeline } from '@/components/Timeline'
import { getRooms, getTimeline } from '@/lib/museum/catalogue'
import { layoutTimeline } from '@/lib/museum/timeline'

// "?room=…" is rewritten to /frise/salle/[room] in next.config.ts, so filters stay static.
export const metadata = { title: 'La frise 2006–2046' }

export default function Page() {
  return <Timeline layout={layoutTimeline(getTimeline())} rooms={getRooms()} />
}

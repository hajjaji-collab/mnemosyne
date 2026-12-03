// Ephemeral exhibition schedule: pure functions on Paris wall-clock time.
// Client-safe (no server imports), so the hall countdown can recompute in the browser.

export type Exhibition = {
  id: string
  title: string
  pitch: string
  from: string // "HH:MM", Paris time, inclusive
  to: string // "HH:MM", Paris time, exclusive; "00:00" means midnight at the end of the day
  exhibits: string[]
}

export const DAY = 24 * 60

const parisClock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Minutes since midnight, Paris time (0–1439), whatever the server or browser time zone. */
export function parisMinutes(now: Date): number {
  const parts = parisClock.formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return (get('hour') % 24) * 60 + get('minute')
}

export function toMinutes(hhmm: string): number {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm)
  if (!m) throw new Error(`Invalid time "${hhmm}" (expected HH:MM)`)
  return Number(m[1]) * 60 + Number(m[2])
}

/** Start and end in minutes; the end is in (start, start + 1440]. */
export function span(e: Pick<Exhibition, 'from' | 'to'>): { start: number; end: number } {
  const start = toMinutes(e.from)
  let end = toMinutes(e.to)
  if (end <= start) end += DAY
  return { start, end }
}

function contains(e: Exhibition, minute: number): boolean {
  const { start, end } = span(e)
  return (minute >= start && minute < end) || (minute + DAY >= start && minute + DAY < end)
}

/** Throws unless the windows cover all 24 hours exactly once. */
export function assertFullDay(schedule: Exhibition[]): void {
  const owner = new Array<string | undefined>(DAY)
  for (const e of schedule) {
    const { start, end } = span(e)
    for (let m = start; m < end; m++) {
      const i = m % DAY
      if (owner[i]) throw new Error(`"${e.id}" overlaps "${owner[i]}" at ${formatClock(i)}`)
      owner[i] = e.id
    }
  }
  const gap = owner.findIndex((o) => !o)
  if (gap >= 0) throw new Error(`No exhibition at ${formatClock(gap)}`)
}

export function findCurrent(schedule: Exhibition[], now: Date): Exhibition {
  const minute = parisMinutes(now)
  const found = schedule.find((e) => contains(e, minute))
  if (!found) throw new Error(`No exhibition at ${formatClock(minute)}`)
  return found
}

export function findNext(schedule: Exhibition[], now: Date): Exhibition {
  const current = findCurrent(schedule, now)
  const end = span(current).end % DAY
  return schedule.find((e) => toMinutes(e.from) === end) ?? current
}

export function minutesLeft(schedule: Exhibition[], now: Date): number {
  const current = findCurrent(schedule, now)
  const end = span(current).end % DAY
  const left = (end - parisMinutes(now) + DAY) % DAY
  return left === 0 ? DAY : left
}

export function formatClock(minute: number): string {
  const m = ((minute % DAY) + DAY) % DAY
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** "1 h 12", "45 min", "2 h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`
}

/** Human time label: "14 h", "9 h 30". */
export function formatHour(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`
}

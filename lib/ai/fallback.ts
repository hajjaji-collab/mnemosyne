// No-AI mode: a useful answer from planVisit + search, with no external call.
import { getRooms, type Exhibit, type RoomId } from '../museum/catalogue'
import { DURATIONS, planVisit, type Duration } from '../museum/planVisit'
import { searchExhibits } from '../museum/search'
import type { CopilotInput, CopilotResponse } from './schema'
import { toExhibitRefs } from './refs'

const ROOM_WORDS: Record<RoomId, RegExp> = {
  vivant: /vivant|sant[ée]|m[ée]dec|biolog|adn|g[ée]n[ée]t/i,
  climat: /climat|[ée]nergie|plan[èe]te|environnement|solaire/i,
  espace: /espace|spatial|mars|lune|[ée]toile|fus[ée]e|orbite|astro/i,
  numerique: /num[ée]rique|\bia\b|intelligence artificielle|ordinateur|informatique|robot|internet/i,
  societe: /soci[ée]t[ée]|ensemble|d[ée]mocratie|[ée]cole|ville/i,
  curiosites: /curiosit|[ée]trange|bizarre|insolite|hasard/i,
}

/** Reads "10 minutes" and room themes out of the question when the form fields are empty. */
export function inferPreferences(input: CopilotInput): { minutes: Duration; interests: RoomId[] } {
  const found = input.question.match(/(\d{1,3})\s*(?:min|minutes?)\b/i)
  const asked = found ? Number(found[1]) : undefined
  const nearest = (n: number): Duration =>
    DURATIONS.reduce<Duration>((best, d) => (Math.abs(d - n) < Math.abs(best - n) ? d : best), 10)
  const minutes: Duration = input.minutes ?? (asked ? nearest(asked) : 10)
  const interests = input.interests?.length
    ? input.interests
    : (Object.keys(ROOM_WORDS) as RoomId[]).filter((id) => ROOM_WORDS[id].test(input.question))
  return { minutes, interests }
}

export function fallbackAnswer(input: CopilotInput): CopilotResponse {
  const { minutes, interests } = inferPreferences(input)
  const matches = searchExhibits(input.question, {}, 3)
  const plan = planVisit({ minutes, interests })
  const names = Object.fromEntries(getRooms().map((r) => [r.id, r.name]))

  const seen = new Set<string>()
  const exhibits: Exhibit[] = []
  for (const e of [...matches, ...plan]) {
    if (!seen.has(e.slug)) {
      seen.add(e.slug)
      exhibits.push(e)
    }
  }

  const parts: string[] = []
  if (matches.length) {
    const top = matches[0]
    parts.push(`Le souvenir le plus proche de votre question : « ${top.title} » (${top.year}, ${top.who}). ${top.falc}`)
  }
  const where = interests.length ? ` dans ${interests.map((i) => `la salle ${names[i]}`).join(' et ')}` : ''
  parts.push(
    `Pour ${minutes} minutes${where}, je vous propose ${plan.length} souvenir${plan.length > 1 ? 's' : ''}, du plus ancien au plus récent : ${plan
      .map((e) => `« ${e.title} » (${e.year})`)
      .join(', ')}.`,
  )
  return { mode: 'sans-ia', answer: parts.join('\n\n'), exhibits: toExhibitRefs(exhibits.map((e) => e.slug)) }
}

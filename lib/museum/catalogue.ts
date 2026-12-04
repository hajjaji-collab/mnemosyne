import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import YAML from 'yaml'
import { z } from 'zod'
import { flags } from '../flags'
import { assertFullDay, type Exhibition as EphemeralExhibition } from './schedule'

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const Room = z.enum(['vivant', 'climat', 'espace', 'numerique', 'societe', 'curiosites'])
export type RoomId = z.infer<typeof Room>

export const Exhibit = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    year: z.number().int(), // 2006–2046; anomalies may break this on purpose
    room: Room,
    kind: z.enum(['fait', 'futur']),
    who: z.string(),
    falc: z.string().max(220),
    image: z.string(),
    alt: z.string().min(10),
    credit: z.string(),
    /** Source page of the image (licence and author), e.g. on Wikimedia Commons. */
    creditUrl: z.string().url().optional(),
    sources: z.array(z.url()).default([]),
    anomaly: z.string().optional(),
    body: z.string().min(50),
  })
  .refine((e) => e.kind === 'futur' || e.sources.length > 0, {
    message: 'a real fact needs a source',
  })
  .refine((e) => e.anomaly || (e.year >= 2006 && e.year <= 2046), {
    message: 'year out of range without an anomaly',
  })
export type Exhibit = z.infer<typeof Exhibit>
export type ExhibitKind = Exhibit['kind']

export const RoomInfo = z.object({
  id: Room,
  name: z.string().min(2),
  tagline: z.string().min(2),
  colour: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  order: z.number().int(),
  /** Roman numeral shown on doors and room headers (I–VI). */
  numeral: z.string().regex(/^[IVX]+$/),
  /** Name of the room's ambiance, e.g. "La serre". */
  vibe: z.string().min(2),
  /** One sentence describing the décor, read on the room's page. */
  decor: z.string().min(10),
  /** The room's epigraph: a public-domain French quote, its source, and why it belongs in this room. */
  quote: z.object({
    text: z.string().min(10).max(160),
    author: z.string().min(2),
    source: z.string().min(2),
    meaning: z.string().min(10).max(200),
  }),
  floorPlan: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
})
export type RoomInfo = z.infer<typeof RoomInfo>

export const TourStep = z.object({ exhibit: z.string(), narration: z.string().min(10) })
export const Tour = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  minutes: z.number().int().positive(),
  intro: z.string().min(10),
  steps: z.array(TourStep).min(1),
})
export type Tour = z.infer<typeof Tour>

const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'expected "HH:MM"')
export const EphemeralSchema = z.array(
  z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    pitch: z.string().min(10),
    from: HHMM,
    to: HHMM,
    exhibits: z.array(z.string()).min(1).max(3),
  }),
)

export const AnomalyTarget = z.enum([
  'exhibit-year',
  'exhibit-caption',
  'exhibit-credit',
  'timeline',
  'floor-plan',
  'footer-clock',
  'mascot',
])
export const Anomaly = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  target: AnomalyTarget,
  where: z.string().min(5),
  what: z.string().min(10),
  intent: z.string().min(10),
  hint: z.string().min(5),
  label: z.string().optional(),
  href: z.string().startsWith('/').optional(),
  variants: z.array(z.string().min(5)).optional(),
})
export type Anomaly = z.infer<typeof Anomaly>

// ---------------------------------------------------------------------------
// Loading (build time / server only)
// ---------------------------------------------------------------------------

const CONTENT_DIR = path.join(process.cwd(), 'content')

type Catalogue = {
  rooms: RoomInfo[]
  exhibits: Exhibit[]
  tours: Tour[]
  ephemeral: EphemeralExhibition[]
  anomalies: Anomaly[]
}

/** Formats a Zod error as "file: field: message" lines. */
function describe(file: string, error: z.ZodError): string {
  const lines = error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
  return `Invalid content in ${file}:\n${lines.join('\n')}`
}

/** YAML turns `key:` into null; treat null as "absent" so optional fields work. */
function dropNulls(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined))
}

function rel(file: string): string {
  return path.relative(process.cwd(), file).replaceAll('\\', '/')
}

function parseWith<T>(schema: z.ZodType<T>, file: string, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) throw new Error(describe(rel(file), result.error))
  return result.data
}

function listFiles(dir: string, ext: string[]): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => ext.some((e) => f.endsWith(e)))
    .sort()
    .map((f) => path.join(dir, f))
}

/** Loads and validates every content file. Throws with the file name on any error. */
export function loadCatalogue(dir: string = CONTENT_DIR): Catalogue {
  const roomsFile = path.join(dir, 'rooms.yml')
  const rawRooms = YAML.parse(fs.readFileSync(roomsFile, 'utf8'))
  const rooms = parseWith(z.array(RoomInfo), roomsFile, rawRooms).sort((a, b) => a.order - b.order)

  const exhibits = listFiles(path.join(dir, 'exhibits'), ['.md']).map((file) => {
    const { data, content } = matter(fs.readFileSync(file, 'utf8'))
    const exhibit = parseWith(Exhibit, file, { ...dropNulls(data), body: content.trim() })
    const expected = path.basename(file, '.md')
    if (exhibit.slug !== expected) {
      throw new Error(`Invalid content in ${rel(file)}:\n  - slug: "${exhibit.slug}" must match the file name "${expected}"`)
    }
    return exhibit
  })

  const tours = listFiles(path.join(dir, 'tours'), ['.yml', '.yaml']).map((file) =>
    parseWith(Tour, file, YAML.parse(fs.readFileSync(file, 'utf8'))),
  )

  const ephemeralFile = path.join(dir, 'ephemeral.yml')
  const ephemeral = fs.existsSync(ephemeralFile)
    ? parseWith(EphemeralSchema, ephemeralFile, YAML.parse(fs.readFileSync(ephemeralFile, 'utf8')))
    : []
  if (ephemeral.length > 0) {
    try {
      assertFullDay(ephemeral)
    } catch (err) {
      throw new Error(`Invalid content in content/ephemeral.yml:\n  - ${(err as Error).message}`)
    }
  }

  const anomaliesFile = path.join(dir, 'anomalies.yml')
  const anomalies = fs.existsSync(anomaliesFile)
    ? parseWith(z.array(Anomaly), anomaliesFile, YAML.parse(fs.readFileSync(anomaliesFile, 'utf8')))
    : []

  // Cross-file checks
  const anomalyIds = new Set(anomalies.map((a) => a.id))
  for (const e of exhibits) {
    if (e.anomaly && !anomalyIds.has(e.anomaly)) {
      throw new Error(
        `Invalid content in content/exhibits/${e.slug}.md:\n  - anomaly: unknown id "${e.anomaly}" (see content/anomalies.yml)`,
      )
    }
  }
  const slugs = new Set<string>()
  for (const e of exhibits) {
    if (slugs.has(e.slug)) throw new Error(`Duplicate exhibit slug "${e.slug}"`)
    slugs.add(e.slug)
  }
  for (const t of tours) {
    for (const s of t.steps) {
      if (!slugs.has(s.exhibit)) {
        throw new Error(`Invalid content in content/tours/${t.id}.yml:\n  - steps: unknown exhibit "${s.exhibit}"`)
      }
    }
  }

  for (const x of ephemeral) {
    for (const slug of x.exhibits) {
      if (!slugs.has(slug)) {
        throw new Error(`Invalid content in content/ephemeral.yml:\n  - ${x.id}: unknown exhibit "${slug}"`)
      }
    }
  }

  return { rooms, exhibits, tours, ephemeral, anomalies }
}

let cached: Catalogue | undefined
function catalogue(): Catalogue {
  cached ??= loadCatalogue()
  return cached
}

// ---------------------------------------------------------------------------
// Typed getters
// ---------------------------------------------------------------------------

export type ExhibitFilter = { room?: RoomId; kind?: ExhibitKind }

export function getRooms(): RoomInfo[] {
  return catalogue().rooms
}

export function getRoom(id: string): RoomInfo | undefined {
  return catalogue().rooms.find((r) => r.id === id)
}

/** Exhibits sorted by year, then title. */
export function getExhibits(filter: ExhibitFilter = {}): Exhibit[] {
  return catalogue()
    .exhibits.filter((e) => (!filter.room || e.room === filter.room) && (!filter.kind || e.kind === filter.kind))
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'fr'))
}

/** True when the exhibit's image file exists in public/. Missing images get a "restoration" placeholder. */
export function hasImage(exhibit: Pick<Exhibit, 'image'>): boolean {
  return fs.existsSync(path.join(process.cwd(), 'public', exhibit.image))
}

export function getExhibit(slug: string): Exhibit | undefined {
  return catalogue().exhibits.find((e) => e.slug === slug)
}

/** Number of exhibits per room id (rooms with none map to 0). */
export function getRoomCounts(): Record<RoomId, number> {
  const counts = Object.fromEntries(getRooms().map((r) => [r.id, 0])) as Record<RoomId, number>
  for (const e of catalogue().exhibits) counts[e.room] += 1
  return counts
}

/** Previous and next exhibit within the same room (year order). */
export function getNeighbours(slug: string): { prev?: Exhibit; next?: Exhibit } {
  const exhibit = getExhibit(slug)
  if (!exhibit) return {}
  const inRoom = getExhibits({ room: exhibit.room })
  const i = inRoom.findIndex((e) => e.slug === slug)
  return { prev: inRoom[i - 1], next: inRoom[i + 1] }
}

export type TimelineGroup = { year: number; exhibits: Exhibit[]; anomaly?: string }

/**
 * Exhibits grouped by year, ascending. An exhibit carrying a "timeline" anomaly
 * gets its own group, so its year shows up a second time on the frise.
 */
export function getTimeline(filter: ExhibitFilter = {}): TimelineGroup[] {
  const timelineAnomalies = new Set(getActiveAnomalies().filter((a) => a.target === 'timeline').map((a) => a.id))
  const groups = new Map<string, TimelineGroup>()
  for (const e of getExhibits(filter)) {
    const echo = e.anomaly && timelineAnomalies.has(e.anomaly) ? e.anomaly : undefined
    const key = echo ? `${e.year}:${echo}` : String(e.year)
    const group = groups.get(key) ?? { year: e.year, exhibits: [], ...(echo ? { anomaly: echo } : {}) }
    group.exhibits.push(e)
    groups.set(key, group)
  }
  return [...groups.values()].sort((a, b) => a.year - b.year || Number(!!a.anomaly) - Number(!!b.anomaly))
}

/** The "Bug dans la matrice" registry (content/anomalies.yml). */
export function getAnomalies(): Anomaly[] {
  return catalogue().anomalies
}

export function getAnomaly(id: string | undefined): Anomaly | undefined {
  return id ? catalogue().anomalies.find((a) => a.id === id) : undefined
}

/** The registry, or nothing when the `anomalies` flag is off. */
export function getActiveAnomalies(): Anomaly[] {
  return flags.anomalies ? getAnomalies() : []
}

/** The anomaly an element should carry (data-anomaly), if this exhibit has one at that target. */
export function anomalyOn(exhibit: Exhibit, target: Anomaly['target']): Anomaly | undefined {
  const anomaly = flags.anomalies ? getAnomaly(exhibit.anomaly) : undefined
  return anomaly?.target === target ? anomaly : undefined
}

/** The anomaly that lives at a site-wide target (floor plan, footer clock, mascot). */
export function anomalyAt(target: Anomaly['target']): Anomaly | undefined {
  return getActiveAnomalies().find((a) => a.target === target)
}

/** Image credits, one entry per exhibit, sorted by title. */
export function getCredits(): { slug: string; title: string; image: string; credit: string; creditUrl?: string }[] {
  return [...catalogue().exhibits]
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'))
    .map(({ slug, title, image, credit, creditUrl }) => ({ slug, title, image, credit, creditUrl }))
}

/** The daily schedule of ephemeral exhibitions, in file order. */
export function getEphemeral(): EphemeralExhibition[] {
  return catalogue().ephemeral
}

export function getTours(): Tour[] {
  return catalogue().tours
}

export function getTour(id: string): Tour | undefined {
  return catalogue().tours.find((t) => t.id === id)
}

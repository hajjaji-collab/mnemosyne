import type { RoomInfo } from '@/lib/museum/catalogue'

const MAX_LINE = 13

/** Splits a room name into short lines so it fits its rectangle. */
function wrap(label: string): string[] {
  const lines: string[] = []
  for (const word of label.split(' ')) {
    const last = lines.at(-1)
    // "&" never ends a line: "Numérique & IA" wraps as "Numérique" / "& IA".
    const fits = last !== undefined && word !== '&' && `${last} ${word}`.length <= MAX_LINE
    if (fits) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

/**
 * Inline SVG plan of the museum (600 × 400 viewBox, coordinates from rooms.yml).
 * Each room is a plain <a> with a visible text label, so it works without JS and by keyboard.
 */
type Door = { id: string; label: string; href: string }

export function FloorPlan({
  rooms,
  counts,
  door,
}: {
  rooms: RoomInfo[]
  counts: Partial<Record<string, number>>
  /** A half-hidden extra door from the anomaly registry (never from rooms.yml). */
  door?: Door
}) {
  return (
    <svg
      viewBox="0 0 600 400"
      className="floor-plan h-auto w-full"
      aria-labelledby="plan-titre"
      role="group"
    >
      <title id="plan-titre">Plan du musée : choisissez une salle</title>
      <rect x="0" y="0" width="600" height="400" rx="16" className="floor-plan-ground" />
      <text x="300" y="203" textAnchor="middle" dominantBaseline="middle" className="floor-plan-corridor" aria-hidden="true">
        ← Galerie centrale →
      </text>
      {rooms.map((room) => {
        const { x, y, w, h } = room.floorPlan
        const lines = wrap(room.name)
        const cx = x + w / 2
        const lineHeight = 26
        const top = y + h / 2 - ((lines.length - 1) * lineHeight) / 2
        const count = counts[room.id] ?? 0
        return (
          <a key={room.id} href={`/salles/${room.id}`} className="floor-plan-room">
            <rect x={x} y={y} width={w} height={h} rx="10" fill={room.colour} />
            <text x={cx} y={y + 26} textAnchor="middle" className="floor-plan-number">
              Salle {room.order}
            </text>
            <text x={cx} y={top} textAnchor="middle" dominantBaseline="middle" className="floor-plan-name">
              {lines.map((line, i) => (
                <tspan key={i} x={cx} dy={i === 0 ? 0 : lineHeight}>
                  {line}
                </tspan>
              ))}
            </text>
            <text x={cx} y={y + h - 16} textAnchor="middle" className="floor-plan-number">
              {count} {count > 1 ? 'souvenirs' : 'souvenir'}
            </text>
          </a>
        )
      })}
      {door && (
        <a href={door.href} className="floor-plan-door" data-anomaly={door.id} aria-label={door.label}>
          <rect x="582" y="187" width="16" height="26" rx="3" />
          <text x="590" y="204" textAnchor="middle" aria-hidden="true">
            7
          </text>
        </a>
      )}
    </svg>
  )
}

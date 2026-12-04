// Server only: builds the small context that locate() needs (six rooms, one entry per exhibit).

import { getExhibits, getRooms } from './catalogue'
import type { LocationContext } from './location'

export function getLocationContext(): LocationContext {
  return {
    rooms: getRooms().map((r) => ({ id: r.id, name: r.name, numeral: r.numeral, colour: r.colour })),
    exhibitRoom: Object.fromEntries(getExhibits().map((e) => [e.slug, e.room])),
  }
}

// Ephemeral exhibitions (server): the schedule comes from content/ephemeral.yml.
import { getEphemeral } from './catalogue'
import { findCurrent, findNext, minutesLeft, type Exhibition } from './schedule'

export function currentExhibition(now: Date): Exhibition {
  return findCurrent(getEphemeral(), now)
}

export function nextExhibition(now: Date): Exhibition {
  return findNext(getEphemeral(), now)
}

export function minutesUntilClose(now: Date): number {
  return minutesLeft(getEphemeral(), now)
}

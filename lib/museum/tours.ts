// Guided tours: step lookup (server only: reads the catalogue).
import { getExhibit, getTour, getTours, type Exhibit, type Tour } from './catalogue'

export type TourStepView = {
  tour: Tour
  step: number // 1-based
  total: number
  narration: string
  exhibit: Exhibit
  prevHref?: string
  nextHref?: string
}

import { stepHref } from "./tourProgress"

export { stepHref }

/** Resolves a 1-based step of a tour, or undefined if either does not exist. */
export function getTourStep(tourId: string, step: number): TourStepView | undefined {
  const tour = getTour(tourId)
  if (!tour || !Number.isInteger(step) || step < 1 || step > tour.steps.length) return undefined
  const s = tour.steps[step - 1]
  const exhibit = getExhibit(s.exhibit)
  if (!exhibit) return undefined
  const total = tour.steps.length
  return {
    tour,
    step,
    total,
    narration: s.narration,
    exhibit,
    prevHref: step > 1 ? stepHref(tour.id, step - 1) : undefined,
    nextHref: step < total ? stepHref(tour.id, step + 1) : undefined,
  }
}

export function allTourSteps(): { tour: string; step: string }[] {
  return getTours().flatMap((t) => t.steps.map((_, i) => ({ tour: t.id, step: String(i + 1) })))
}

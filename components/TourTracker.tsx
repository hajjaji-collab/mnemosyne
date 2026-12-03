'use client'

import { useEffect } from 'react'
import { emit } from '@/lib/events'
import { parseProgress, recordStep, TOURS_KEY } from '@/lib/museum/tourProgress'

/** Saves tour progress in localStorage and emits tour-step / tour-done. Renders nothing. */
export function TourTracker({ tour, step, total }: { tour: string; step: number; total: number }) {
  useEffect(() => {
    try {
      const progress = parseProgress(JSON.parse(localStorage.getItem(TOURS_KEY) ?? 'null'))
      localStorage.setItem(TOURS_KEY, JSON.stringify(recordStep(progress, tour, step, total, Date.now())))
    } catch {
      // Storage blocked: the tour still works, it just won't offer "Reprendre".
    }
    emit({ type: 'tour-step', tour, step, total })
    if (step === total) emit({ type: 'tour-done', tour })
  }, [tour, step, total])
  return null
}

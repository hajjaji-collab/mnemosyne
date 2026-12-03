// Typed app event bus (client side). Features never import each other:
// they emit and listen to these events instead.

export type MuseumEvent =
  | { type: 'enter-room'; room: string }
  | { type: 'view-exhibit'; slug: string }
  | { type: 'exhibit-read'; slug: string } // article end reached
  | { type: 'exhibit-listened'; slug: string }
  | { type: 'memory-low'; slug: string; integrity: number }
  | { type: 'tour-step'; tour: string; step: number; total: number }
  | { type: 'tour-done'; tour: string }
  | { type: 'anomaly-found'; id: string; found: number; total: number }
  | { type: 'idle'; seconds: number }
  | { type: 'not-found'; path: string }
  | { type: 'copilot-open' }

const EVENT_NAME = 'museum'

export function emit(e: MuseumEvent): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<MuseumEvent>(EVENT_NAME, { detail: e }))
}

export function on(fn: (e: MuseumEvent) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (ev: Event) => fn((ev as CustomEvent<MuseumEvent>).detail)
  window.addEventListener(EVENT_NAME, listener)
  return () => window.removeEventListener(EVENT_NAME, listener)
}

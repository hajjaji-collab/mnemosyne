// User settings, stored in localStorage under "mnemo:prefs".
// They are applied as data-* attributes on <html>; CSS reads them.

export type Prefs = {
  textSize: 0 | 1 | 2
  contrast: boolean
  legibleFont: boolean
  lineSpacing: boolean
  reducedMotion: boolean | 'system'
  stableMemory: boolean
  mascot: { minimised: boolean; muted: boolean; level: 'discret' | 'normal' | 'bavard' }
  /** Hall view: the immersive 3D lobby (on capable devices) or the 2D plan. */
  lobby: '3d' | '2d'
  /** The short 3D hallway walk between pages (computers only; never with reduced motion). */
  hallway: boolean
}

export const PREFS_KEY = 'mnemo:prefs'

export const defaultPrefs: Prefs = {
  textSize: 0,
  contrast: false,
  legibleFont: false,
  lineSpacing: false,
  reducedMotion: 'system',
  stableMemory: false,
  mascot: { minimised: false, muted: true, level: 'normal' },
  lobby: '3d',
  hallway: true,
}

/** Merges unknown stored data over the defaults, keeping only valid values. */
export function normalisePrefs(raw: unknown): Prefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const m = (p.mascot && typeof p.mascot === 'object' ? p.mascot : {}) as Record<string, unknown>
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
  return {
    textSize: p.textSize === 1 || p.textSize === 2 ? p.textSize : 0,
    contrast: bool(p.contrast, defaultPrefs.contrast),
    legibleFont: bool(p.legibleFont, defaultPrefs.legibleFont),
    lineSpacing: bool(p.lineSpacing, defaultPrefs.lineSpacing),
    reducedMotion: typeof p.reducedMotion === 'boolean' ? p.reducedMotion : 'system',
    stableMemory: bool(p.stableMemory, defaultPrefs.stableMemory),
    mascot: {
      minimised: bool(m.minimised, defaultPrefs.mascot.minimised),
      muted: bool(m.muted, defaultPrefs.mascot.muted),
      level: m.level === 'discret' || m.level === 'bavard' ? m.level : 'normal',
    },
    lobby: p.lobby === '2d' ? '2d' : '3d',
    hallway: bool(p.hallway, defaultPrefs.hallway),
  }
}

export function readPrefs(): Prefs {
  try {
    return normalisePrefs(JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null'))
  } catch {
    return defaultPrefs
  }
}

export function writePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // Storage can be full or blocked: the setting still applies for this page.
  }
  applyPrefs(prefs)
}

/** True when animation must stop: the explicit setting wins, otherwise the system setting. */
export function motionReduced(prefs: Prefs, systemReduced: boolean): boolean {
  return prefs.reducedMotion === 'system' ? systemReduced : prefs.reducedMotion
}

/** Data attributes that CSS reads. Must stay in sync with PREFS_INLINE_SCRIPT. */
export function applyPrefs(prefs: Prefs, root: HTMLElement = document.documentElement): void {
  root.dataset.textSize = String(prefs.textSize)
  root.dataset.contrast = String(prefs.contrast)
  root.dataset.legibleFont = String(prefs.legibleFont)
  root.dataset.lineSpacing = String(prefs.lineSpacing)
  root.dataset.reducedMotion = String(prefs.reducedMotion)
  root.dataset.stableMemory = String(prefs.stableMemory)
}

/** Runs in <head> before paint, so there is no flash of default settings. */
export const PREFS_INLINE_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
  PREFS_KEY,
)})||'{}')||{},d=document.documentElement.dataset;d.textSize=String(p.textSize===1||p.textSize===2?p.textSize:0);d.contrast=String(p.contrast===true);d.legibleFont=String(p.legibleFont===true);d.lineSpacing=String(p.lineSpacing===true);d.reducedMotion=typeof p.reducedMotion==='boolean'?String(p.reducedMotion):'system';d.stableMemory=String(p.stableMemory===true)}catch(e){}`

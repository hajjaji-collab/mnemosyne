// One switch per défi feature. Turn a flag off to hide a broken feature without reverting.
export const flags = {
  mascot: true,
  fading: true,
  anomalies: true,
  copilot: true,
  guestbook: true,
  immersive: true,
  /** The 3D hallway between pages and its "Vous êtes ici" plan (the plan itself never needs 3D). */
  hallway: true,
} as const

export type Flag = keyof typeof flags

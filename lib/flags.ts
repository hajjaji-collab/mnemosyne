// One switch per défi feature. Turn a flag off to hide a broken feature without reverting.
export const flags = {
  mascot: true,
  fading: true,
  anomalies: true,
  copilot: true,
  guestbook: true,
  immersive: true,
} as const

export type Flag = keyof typeof flags

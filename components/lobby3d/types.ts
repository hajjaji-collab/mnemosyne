// Plain data the server passes to the lobby. The 3D code never reads files (rule 4).

export type LobbyDoor = {
  id: string
  name: string
  tagline: string
  colour: string
  href: string
  /** Number of exhibits in the room (0 for the hidden door). */
  count: number
  /** Exhibit slugs, used to average the room's integrity. */
  slugs: string[]
  /** 'room' doors sit in the middle of a wall; the 'hidden' one hides in a corner. */
  kind: 'room' | 'hidden'
}

/** Shortest signed angle from a to b, in radians. */
export function angleDelta(a: number, b: number): number {
  const d = (b - a) % (Math.PI * 2)
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d
}

export const APOTHEM = 8
export const FLY_MS = 600

/**
 * Where a door faces: room doors sit at the centre of wall i (every 60°),
 * the hidden door sits in the corner between walls 1 and 2.
 */
export function doorYaw(door: LobbyDoor, roomIndex: number): number {
  return door.kind === 'hidden' ? (Math.PI / 3) * 1.5 : (Math.PI / 3) * roomIndex
}

/**
 * Camera state shared by the HTML overlay and the scene. It changes every frame, so it lives
 * outside React state (no re-render); everything goes through methods.
 */
export class CameraRig {
  private yaw = 0
  private targetYaw = 0
  private drift = 0
  private fly: { index: number; start: number } | null = null

  lookAt(yaw: number, immediate: boolean): void {
    this.targetYaw = yaw
    if (immediate) this.yaw = yaw
  }
  /** Drag to turn. Ignored while flying toward a door. */
  turnBy(radians: number, immediate: boolean): void {
    if (this.fly) return
    this.targetYaw += radians
    if (immediate) this.yaw = this.targetYaw
  }
  setDrift(radians: number): void {
    this.drift = radians
  }
  startFly(index: number, now: number): void {
    this.fly = { index, start: now }
  }
  /** Advances one frame and returns the camera yaw (with drift) and fly progress (0–1, or null). */
  step(delta: number, motion: boolean, now: number): { yaw: number; flyIndex: number | null; flyT: number } {
    const d = angleDelta(this.yaw, this.targetYaw)
    this.yaw = motion ? this.yaw + d * Math.min(1, delta * 6) : this.targetYaw
    const flyT = this.fly ? Math.min(1, (now - this.fly.start) / FLY_MS) : 0
    return { yaw: this.yaw + (motion ? this.drift : 0), flyIndex: this.fly?.index ?? null, flyT }
  }
}

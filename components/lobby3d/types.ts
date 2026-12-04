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
  /** Years the room covers, lettered under its name: "2012 – 2044". Empty for the hidden door. */
  span?: string
  /** The same span as a phrase for screen readers: "de 2012 à 2044". */
  spanPhrase?: string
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
 * The camera turns (yaw), looks up and down a little (pitch, clamped) and, in first-person mode,
 * walks: x and z are its offset from the starting eye position, in metres.
 */
export class CameraRig {
  private yaw = 0
  private targetYaw = 0
  private pitch = 0
  private drift = 0
  private fly: { index: number; start: number; fromX: number; fromZ: number } | null = null
  x = 0
  z = 0

  /** @param pitchLimit how far the visitor may look up or down, in radians. */
  constructor(private readonly pitchLimit = (10 * Math.PI) / 180) {}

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
  /** Mouse look (first-person mode): follows the mouse at once, no easing. */
  lookBy(dx: number, dy: number): void {
    if (this.fly) return
    this.yaw -= dx * MOUSE_SPEED
    this.targetYaw = this.yaw
    this.pitch = Math.max(-this.pitchLimit, Math.min(this.pitchLimit, this.pitch - dy * MOUSE_SPEED))
  }
  /** Walks in the direction the camera faces: forward and strafe are -1, 0 or 1. */
  walk(forward: number, strafe: number, delta: number): void {
    if (this.fly || (!forward && !strafe)) return
    const len = Math.hypot(forward, strafe)
    const step = (WALK_SPEED * Math.min(delta, 0.1)) / len
    const sin = Math.sin(this.yaw)
    const cos = Math.cos(this.yaw)
    this.x += (-sin * forward + cos * strafe) * step
    this.z += (-cos * forward - sin * strafe) * step
  }
  /** Puts the walker back somewhere (used by the scenes to keep it inside the room). */
  place(x: number, z: number): void {
    this.x = x
    this.z = z
  }
  setDrift(radians: number): void {
    this.drift = radians
  }
  startFly(index: number, now: number): void {
    this.fly = { index, start: now, fromX: this.x, fromZ: this.z }
  }
  /** True while the camera flies toward a door or a work: walking and clicks wait. */
  get flying(): boolean {
    return this.fly !== null
  }
  /** Advances one frame and returns the camera angles (with drift), position offset and fly progress (0–1, or null). */
  step(
    delta: number,
    motion: boolean,
    now: number,
  ): { yaw: number; pitch: number; x: number; z: number; flyIndex: number | null; flyT: number; fromX: number; fromZ: number } {
    const d = angleDelta(this.yaw, this.targetYaw)
    this.yaw = motion ? this.yaw + d * Math.min(1, delta * 6) : this.targetYaw
    const flyT = this.fly ? Math.min(1, (now - this.fly.start) / FLY_MS) : 0
    return {
      yaw: this.yaw + (motion ? this.drift : 0),
      pitch: this.pitch,
      x: this.x,
      z: this.z,
      flyIndex: this.fly?.index ?? null,
      flyT,
      fromX: this.fly?.fromX ?? this.x,
      fromZ: this.fly?.fromZ ?? this.z,
    }
  }
}

/** Radians per pixel of mouse movement in first-person mode. */
const MOUSE_SPEED = 0.0022
/** Walking speed in first-person mode, metres per second. */
const WALK_SPEED = 3.2

// ---- Room galleries ----

/** One exhibit as a 3D gallery needs it: plain data from the server. */
export type GalleryWork = {
  slug: string
  title: string
  year: number
  href: string
  /** Image path, or null while the image is being restored. */
  image: string | null
  /** Shown in the 3D visit's detail card. */
  kind?: 'fait' | 'futur'
  falc?: string
}

/** A room's epigraph (from rooms.yml), engraved on its side walls. */
export type RoomQuote = { text: string; author: string; source: string; meaning: string }

export type GalleryRoom = {
  id: string
  name: string
  numeral: string
  vibe: string
  colour: string
  /** Years the room covers, lettered on its back wall next to the room number: "2012 – 2044". */
  span?: string
  quote?: RoomQuote
}

export const GALLERY = { W: 14, D: 10, H: 4.6 } as const
export const GALLERY_EYE: [number, number, number] = [0, 1.65, 2.2]

/** Spreads n slots evenly between two positions (one slot sits in the middle). */
function spread(n: number, from: number, to: number, k: number): number {
  return n <= 1 ? (from + to) / 2 : from + ((to - from) * k) / (n - 1)
}

/**
 * Where a frame hangs on the U path (left wall, back wall, right wall) and which way it faces.
 * Each frame is 2.4 m wide with its label 0.9 m beyond one edge, so side-wall slots sit 3.5 m apart
 * and leave the corners free for the room's décor.
 */
export function framePlacement(i: number, n: number): { position: [number, number, number]; rotationY: number } {
  const { W, D } = GALLERY
  const back = Math.max(1, Math.ceil(n / 3))
  const left = Math.ceil((n - back) / 2)
  const right = n - back - left
  const y = 1.75
  if (i < left) {
    // Left wall, from the entrance toward the back; labels extend toward the back.
    return { position: [-W / 2 + 0.08, y, spread(left, 1.5, -2.0, i)], rotationY: Math.PI / 2 }
  }
  if (i < left + back) {
    return { position: [spread(back, -2.6, 2.4, i - left), y, -D / 2 + 0.08], rotationY: 0 }
  }
  // Right wall, from the back toward the entrance; labels extend toward the entrance.
  return { position: [W / 2 - 0.08, y, spread(right, -2.4, 1.1, i - left - back)], rotationY: -Math.PI / 2 }
}

/** The yaw a camera at the eye needs to face a point. */
export function yawTo(point: [number, number, number]): number {
  return Math.atan2(-(point[0] - GALLERY_EYE[0]), -(point[2] - GALLERY_EYE[2]))
}

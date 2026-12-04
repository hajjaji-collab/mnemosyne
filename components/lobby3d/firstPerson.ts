'use client'

import { Raycaster, Vector2, type Camera, type Object3D } from 'three'
import type { CameraRig } from './types'

// First-person mode for the 3D visit, like a game: the mouse turns the head, the keys walk,
// a crosshair in the centre aims, a click acts on what it aims at (open a door, look at a work).
// Where the browser allows it, the mouse is captured (pointer lock) so it can turn without limit;
// otherwise it turns the head while it moves over the scene. Escape leaves the mode.
// It lives outside React state: the scenes read it every frame. The visit owns one, and the hall
// or the room on screen plugs its camera and its "act" into it.

// Physical key positions: WASD on QWERTY is ZQSD on AZERTY.
const FORWARD = new Set(['KeyW', 'ArrowUp'])
const BACK = new Set(['KeyS', 'ArrowDown'])
const LEFT = new Set(['KeyA'])
const RIGHT = new Set(['KeyD'])
// The arrows turn: the whole visit works from the keyboard alone.
const TURN_LEFT = new Set(['ArrowLeft'])
const TURN_RIGHT = new Set(['ArrowRight'])
/** Every key the mode uses. */
export const MOVE_KEYS = new Set([...FORWARD, ...BACK, ...LEFT, ...RIGHT, ...TURN_LEFT, ...TURN_RIGHT])

/** Turning speed with the keys, radians per second. */
const TURN_SPEED = 1.9

export class FirstPerson {
  /** True while first-person mode is on. */
  active = false
  /** True while the mouse is captured (pointer lock). */
  captured = false
  readonly keys = new Set<string>()
  /** The camera of the view on screen (hall or room). */
  rig: CameraRig | null = null
  /** What a click does right now: open the door or the work in the crosshair. */
  act: (() => void) | null = null

  start(): void {
    this.active = true
  }
  stop(): void {
    this.active = false
    this.keys.clear()
  }
  setCaptured(on: boolean): void {
    this.captured = on
  }
  /** Records a walking key going down or up. */
  press(code: string, down: boolean): void {
    if (down) this.keys.add(code)
    else this.keys.delete(code)
  }
  release(): void {
    this.keys.clear()
  }

  /** Plugs the view on screen into the controller; returns the function that unplugs it. */
  attach(rig: CameraRig, act: () => void): () => void {
    this.rig = rig
    this.act = act
    return () => {
      if (this.rig === rig) {
        this.rig = null
        this.act = null
      }
    }
  }

  /** Walking direction from the keys held: forward and strafe, each -1, 0 or 1. */
  axes(): { forward: number; strafe: number } {
    return { forward: this.has(FORWARD) - this.has(BACK), strafe: this.has(RIGHT) - this.has(LEFT) }
  }

  /** Turns the camera with the keys; call once a frame. */
  turn(rig: CameraRig, delta: number): void {
    const t = this.has(TURN_RIGHT) - this.has(TURN_LEFT)
    if (t) rig.lookBy((t * TURN_SPEED * Math.min(delta, 0.1)) / MOUSE_RADIANS, 0)
  }

  private has(set: Set<string>): number {
    for (const k of this.keys) if (set.has(k)) return 1
    return 0
  }
}

/** Must match CameraRig's mouse speed: lookBy takes pixels. */
const MOUSE_RADIANS = 0.0022

const CENTRE = new Vector2(0, 0)
const ray = new Raycaster()

/**
 * What the crosshair (the centre of the screen) points at: the `target` number stored in the
 * userData of the nearest object hit inside `group`, or null. Objects farther than `far` are ignored.
 */
export function aimAt(camera: Camera, group: Object3D | null, far = 14): number | null {
  if (!group) return null
  ray.setFromCamera(CENTRE, camera)
  ray.far = far
  for (const hit of ray.intersectObject(group, true)) {
    for (let o: Object3D | null = hit.object; o; o = o.parent) {
      const t = o.userData.target
      if (typeof t === 'number') return t
    }
  }
  return null
}

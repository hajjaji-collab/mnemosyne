'use client'

import { useMemo } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'
import { D, W } from './parts'

// Brass posts and velvet ropes in front of the paintings, as in a real museum. They follow the three
// hung walls, 1.1 m out, and stop short of the corners (where the décor stands) and of the entrance.
// The first-person walk keeps the visitor behind them (RoomScene's BOUNDS).

const OUT = 1.1
const POST_H = 0.92
const BRASS = '#c8913a'

/** The rope lines: [start, end] on the floor plane (x, z). */
const LINES: [[number, number], [number, number]][] = [
  [[-W / 2 + OUT, 2.2], [-W / 2 + OUT, -D / 2 + OUT + 0.9]],
  [[-W / 2 + OUT + 1.0, -D / 2 + OUT], [W / 2 - OUT - 1.0, -D / 2 + OUT]],
  [[W / 2 - OUT, -D / 2 + OUT + 0.9], [W / 2 - OUT, 2.2]],
]

function Post({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.04, 20]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, POST_H / 2, 0]}>
        <cylinderGeometry args={[0.028, 0.034, POST_H, 12]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, POST_H + 0.04, 0]}>
        <sphereGeometry args={[0.055, 16, 10]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  )
}

/** A velvet rope sagging between two post tops. */
function Rope({ a, b, colour }: { a: [number, number]; b: [number, number]; colour: string }) {
  const curve = useMemo(() => {
    const top = POST_H - 0.02
    return new CatmullRomCurve3([
      new Vector3(a[0], top, a[1]),
      new Vector3((a[0] + b[0]) / 2, top - 0.2, (a[1] + b[1]) / 2),
      new Vector3(b[0], top, b[1]),
    ])
  }, [a, b])
  return (
    <mesh>
      <tubeGeometry args={[curve, 16, 0.022, 8, false]} />
      <meshStandardMaterial color={colour} roughness={0.85} />
    </mesh>
  )
}

export function Stanchions({ colour }: { colour: string }) {
  const posts = useMemo(() => {
    const out: { line: number; pts: [number, number][] }[] = []
    LINES.forEach(([[x1, z1], [x2, z2]], line) => {
      const len = Math.hypot(x2 - x1, z2 - z1)
      const n = Math.max(1, Math.round(len / 1.7))
      const pts: [number, number][] = []
      for (let k = 0; k <= n; k++) pts.push([x1 + ((x2 - x1) * k) / n, z1 + ((z2 - z1) * k) / n])
      out.push({ line, pts })
    })
    return out
  }, [])
  return (
    <>
      {posts.map(({ line, pts }) => (
        <group key={line}>
          {pts.map(([x, z], k) => (
            <Post key={k} x={x} z={z} />
          ))}
          {pts.slice(1).map((p, k) => (
            <Rope key={`r${k}`} a={pts[k]} b={p} colour={colour} />
          ))}
        </group>
      ))}
    </>
  )
}

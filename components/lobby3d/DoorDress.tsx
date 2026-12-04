'use client'

import type { ReactNode } from 'react'
import type { Decor } from './roomThemes'
import { BellJar, Blink, Column, Fern, Pedestal, Pot, Spin } from './rooms/parts'

// Each room's door in the hall is dressed for its theme, so the visitor can tell the rooms apart
// before reading a word: a greenhouse door with DNA, a timber door with a wind turbine, an airlock,
// a circuit-board door, a Greek portico, a cabinet of curiosities. Primitives only (rule 10).
//
// Local coordinates: the door stands on the floor (y = 0), centred on x = 0, its face toward +z
// (the centre of the hall). The wall is at z = 0; the glowing doorway sits at z = 0.12.

/** The shape of the glowing doorway, and where the lettering goes above it. */
export type DoorShape = { kind: 'arch' | 'rect' | 'round'; w: number; h: number; labelY: number }

export const DOOR_SHAPES: Record<Decor, DoorShape> = {
  serre: { kind: 'arch', w: 2, h: 2.3, labelY: 4.15 },
  vents: { kind: 'arch', w: 2, h: 2.3, labelY: 4.15 },
  observatoire: { kind: 'round', w: 2.3, h: 2.3, labelY: 3.95 },
  machines: { kind: 'rect', w: 1.9, h: 2.7, labelY: 3.85 },
  agora: { kind: 'rect', w: 1.8, h: 2.55, labelY: 4.4 },
  merveilles: { kind: 'arch', w: 1.9, h: 2.3, labelY: 4.15 },
}

type Props = { decor: Decor; colour: string; glow: string; motion: boolean }

// Painted iron (sage), not bare metal: bare dark metal renders as black lines in this light.
const IRON = '#5f7d58'
const BRASS = '#c8913a'
const STONE = '#ece6da'

export function DoorDress({ decor, colour, glow, motion }: Props) {
  const Dress = DRESSES[decor]
  return <Dress colour={colour} glow={glow} motion={motion} />
}

type DressProps = { colour: string; glow: string; motion: boolean }

const DRESSES: Record<Decor, (p: DressProps) => ReactNode> = {
  serre: Greenhouse,
  vents: WindAndSun,
  observatoire: Airlock,
  machines: Circuit,
  agora: Portico,
  merveilles: Cabinet,
}

/** A box, for short. */
function Box({ p, s, c, metal = 0, rough = 0.6, glowing }: { p: [number, number, number]; s: [number, number, number]; c: string; metal?: number; rough?: number; glowing?: number }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={metal} roughness={rough} emissive={glowing ? c : '#000000'} emissiveIntensity={glowing ?? 0} />
    </mesh>
  )
}

/** Vivant & Santé: a wrought-iron greenhouse door with glass panes, two climbing DNA helices, ferns in pots. */
function Greenhouse({ colour, glow, motion }: DressProps) {
  const { h } = DOOR_SHAPES.serre
  const rungs = 14
  return (
    <>
      {/* Iron glazing bars over the glowing doorway */}
      {[-0.5, 0, 0.5].map((x) => {
        const top = h + Math.sqrt(1 - x * x)
        return <Box key={x} p={[x, top / 2, 0.15]} s={[0.04, top, 0.04]} c={IRON} metal={0.15} rough={0.55} />
      })}
      {[0.9, h].map((y) => (
        <Box key={y} p={[0, y, 0.15]} s={[2, 0.04, 0.04]} c={IRON} metal={0.15} rough={0.55} />
      ))}
      <mesh position={[0, h, 0.16]}>
        <torusGeometry args={[1.05, 0.07, 8, 32, Math.PI]} />
        <meshStandardMaterial color={IRON} metalness={0.15} roughness={0.55} />
      </mesh>
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 1.1, h / 2, 0.16]} s={[0.14, h, 0.16]} c={IRON} metal={0.15} rough={0.55} />
      ))}
      {/* DNA double helices on both sides, turning slowly */}
      {[-1, 1].map((s) => (
        <group key={`dna${s}`} position={[s * 1.75, 0.25, 0.45]}>
          <Spin speed={0.5 * s} motion={motion}>
            {Array.from({ length: rungs }, (_, k) => {
              const a = (k / rungs) * Math.PI * 3
              const y = k * 0.22
              const x = Math.cos(a) * 0.24
              const z = Math.sin(a) * 0.24
              return (
                <group key={k}>
                  <mesh position={[x, y, z]}>
                    <sphereGeometry args={[0.06, 12, 8]} />
                    <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.5} />
                  </mesh>
                  <mesh position={[-x, y, -z]}>
                    <sphereGeometry args={[0.06, 12, 8]} />
                    <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.5} />
                  </mesh>
                  <mesh position={[0, y, 0]} rotation={[0, -a, Math.PI / 2]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.48, 6]} />
                    <meshStandardMaterial color="#f2efe6" />
                  </mesh>
                </group>
              )
            })}
          </Spin>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={`pot${s}`} position={[s * 2.55, 0, 0.6]}>
          <Pot colour="#9c5b3b" radius={0.28} height={0.45} />
          <Fern position={[0, 0.35, 0]} scale={0.9} />
        </group>
      ))}
    </>
  )
}

/** Climat & Énergie: a timber door between a wind turbine and a solar panel. */
function WindAndSun({ glow, motion }: DressProps) {
  const { h } = DOOR_SHAPES.vents
  const WOOD = '#8a6a45'
  return (
    <>
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 1.12, h / 2, 0.16]} s={[0.24, h, 0.2]} c={WOOD} rough={0.8} />
      ))}
      <mesh position={[0, h, 0.16]}>
        <torusGeometry args={[1.12, 0.1, 8, 32, Math.PI]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      {/* Wind turbine, its blades turning in the breeze */}
      <group position={[2.35, 0, 0.5]}>
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[0.05, 0.08, 3.5, 12]} />
          <meshStandardMaterial color="#f4f4f2" roughness={0.4} />
        </mesh>
        <Box p={[0, 3.5, -0.05]} s={[0.16, 0.16, 0.36]} c="#f4f4f2" rough={0.4} />
        <group position={[0, 3.5, 0.16]}>
          <Spin speed={1.4} motion={motion} axis="z">
            {[0, 1, 2].map((k) => (
              <group key={k} rotation={[0, 0, (k * Math.PI * 2) / 3]}>
                <Box p={[0, 0.5, 0]} s={[0.09, 1, 0.03]} c="#ffffff" rough={0.3} />
              </group>
            ))}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.1, 12]} />
              <meshStandardMaterial color={glow} />
            </mesh>
          </Spin>
        </group>
      </group>
      {/* Solar panel on a post, tilted toward the light */}
      <group position={[-2.35, 0, 0.6]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
          <meshStandardMaterial color="#5d5f62" metalness={0.6} />
        </mesh>
        <group position={[0, 1.45, 0]} rotation={[-0.75, 0, 0]}>
          <Box p={[0, 0, 0]} s={[1.2, 0.8, 0.05]} c="#1d3557" metal={0.4} rough={0.25} />
          {[-0.3, 0, 0.3].map((x) => (
            <Box key={x} p={[x, 0, 0.03]} s={[0.015, 0.78, 0.01]} c="#9cb7d8" />
          ))}
          <Box p={[0, 0, 0.03]} s={[1.18, 0.015, 0.01]} c="#9cb7d8" />
        </group>
      </group>
    </>
  )
}

/** Espace: a round airlock hatch with rivets, a ringed planet and its moon, a few stars on the wall. */
function Airlock({ colour, glow, motion }: DressProps) {
  const cy = DOOR_SHAPES.observatoire.h / 2 + 0.2
  const STEEL = '#9aa3b8'
  const stars: [number, number][] = [[-2.2, 3.4], [-1.7, 0.7], [-2.6, 1.9], [2.5, 0.9], [1.9, 3.6], [2.7, 2.4], [-1.4, 3.9], [1.3, 0.35]]
  return (
    <>
      <mesh position={[0, cy, 0.17]}>
        <torusGeometry args={[1.28, 0.14, 12, 48]} />
        <meshStandardMaterial color={STEEL} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, cy, 0.2]}>
        <torusGeometry args={[1.12, 0.03, 8, 48]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} emissive={BRASS} emissiveIntensity={0.2} />
      </mesh>
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2
        return (
          <mesh key={k} position={[Math.cos(a) * 1.28, cy + Math.sin(a) * 1.28, 0.3]}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshStandardMaterial color="#d7dce8" metalness={0.9} roughness={0.2} />
          </mesh>
        )
      })}
      {/* Hinges and a locking wheel on the side */}
      {[cy - 0.7, cy + 0.7].map((y) => (
        <Box key={y} p={[-1.45, y, 0.2]} s={[0.28, 0.16, 0.12]} c={STEEL} metal={0.85} rough={0.3} />
      ))}
      <group position={[1.65, cy, 0.25]}>
        <mesh>
          <torusGeometry args={[0.2, 0.03, 8, 24]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
        {[0, 1].map((k) => (
          <group key={k} rotation={[0, 0, (k * Math.PI) / 2]}>
            <Box p={[0, 0, 0]} s={[0.4, 0.03, 0.03]} c={BRASS} metal={0.9} />
          </group>
        ))}
      </group>
      {/* A ringed planet with its moon, beside the hatch */}
      <group position={[-2.15, 2.75, 0.6]}>
        <mesh>
          <sphereGeometry args={[0.32, 32, 16]} />
          <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.35} roughness={0.6} />
        </mesh>
        <mesh rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[0.52, 0.025, 6, 48]} />
          <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.6} />
        </mesh>
        <Spin speed={0.8} motion={motion}>
          <mesh position={[0.75, 0.1, 0]}>
            <sphereGeometry args={[0.08, 16, 8]} />
            <meshStandardMaterial color="#d9d5cc" />
          </mesh>
        </Spin>
      </group>
      {stars.map(([x, y], k) => (
        <mesh key={k} position={[x, y, 0.13]}>
          <sphereGeometry args={[k % 3 ? 0.03 : 0.05, 6, 4]} />
          <meshBasicMaterial color="#fff4d6" toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

/** Numérique & IA: a heavy metal door frame with glowing circuit traces and blinking LEDs. */
function Circuit({ glow, motion }: DressProps) {
  const { w, h } = DOOR_SHAPES.machines
  const METAL = '#2a2530'
  // Traces leaving the frame: [x, y, length, vertical?]
  const traces: [number, number, number, boolean][] = [
    [-1.35, 0.6, 0.9, false], [-1.8, 0.6, 1.4, true], [-1.35, 2.2, 0.6, false], [-1.65, 2.2, 1.2, true],
    [1.35, 1.1, 1.0, false], [1.85, 1.1, 1.6, true], [1.35, 2.5, 0.7, false], [1.7, 2.5, 0.8, true],
  ]
  return (
    <>
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * (w / 2 + 0.15), h / 2, 0.17]} s={[0.3, h, 0.22]} c={METAL} metal={0.7} rough={0.35} />
      ))}
      <Box p={[0, h + 0.18, 0.17]} s={[w + 0.6, 0.36, 0.22]} c={METAL} metal={0.7} rough={0.35} />
      {/* Chamfered top corners */}
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[s * (w / 2 - 0.12), h - 0.12, 0.13]} rotation={[0, 0, s * (Math.PI / 4)]}>
          <boxGeometry args={[0.36, 0.12, 0.04]} />
          <meshStandardMaterial color={METAL} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {/* Light strips along the frame */}
      {[-1, 1].map((s) => (
        <Box key={`l${s}`} p={[s * (w / 2 + 0.15), h / 2, 0.29]} s={[0.04, h - 0.3, 0.01]} c={glow} glowing={1.2} />
      ))}
      <Box p={[0, h + 0.18, 0.29]} s={[w + 0.2, 0.04, 0.01]} c={glow} glowing={1.2} />
      {/* Circuit traces on the wall, ending in pads */}
      {traces.map(([x, y, len, vertical], k) => {
        const s = x < 0 ? -1 : 1
        const p: [number, number, number] = vertical ? [x, y + len / 2, 0.11] : [x + (s * len) / 2, y, 0.11]
        return (
          <group key={k}>
            <Box p={p} s={vertical ? [0.035, len, 0.01] : [len, 0.035, 0.01]} c={glow} glowing={0.9} />
            <mesh position={vertical ? [x, y + len, 0.115] : [x + s * len, y, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
              <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.2} />
            </mesh>
          </group>
        )
      })}
      {/* Status LEDs on the header */}
      {Array.from({ length: 7 }, (_, k) => (
        <Blink key={k} position={[-0.6 + k * 0.2, h + 0.18, 0.3]} colour={k % 3 === 0 ? '#ff6b6b' : glow} size={0.06} speed={2 + k * 0.7} phase={k} motion={motion} />
      ))}
    </>
  )
}

/** Société: a Greek portico, the agora's door: two columns, an entablature with a coloured frieze, a pediment, steps. */
function Portico({ colour }: DressProps) {
  const colH = 3.0
  return (
    <>
      {[-1, 1].map((s) => (
        <Column key={s} position={[s * 1.45, 0.24, 0.55]} colour={STONE} height={colH} />
      ))}
      <Box p={[0, colH + 0.4, 0.45]} s={[3.9, 0.32, 0.7]} c={STONE} />
      <Box p={[0, colH + 0.4, 0.81]} s={[3.9, 0.12, 0.02]} c={colour} />
      {/* Triangular pediment: a three-sided prism, flattened */}
      <mesh position={[0, colH + 0.56, 0.45]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.2]}>
        <cylinderGeometry args={[2.25, 2.25, 0.6, 3, 1, false, Math.PI]} />
        <meshStandardMaterial color={STONE} roughness={0.6} />
      </mesh>
      {/* Steps up to the door */}
      <Box p={[0, 0.06, 0.75]} s={[4.2, 0.12, 1.3]} c="#d8cfbf" />
      <Box p={[0, 0.18, 0.55]} s={[3.6, 0.12, 0.9]} c="#e2d9c9" />
    </>
  )
}

/** Cabinet des curiosités: a carved wooden door with gilded scrolls and a keyhole, a turning gear, a bell jar. */
function Cabinet({ glow, motion }: DressProps) {
  const { h } = DOOR_SHAPES.merveilles
  const WOOD = '#4a2f1a'
  return (
    <>
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 1.1, h / 2, 0.16]} s={[0.26, h, 0.22]} c={WOOD} rough={0.5} />
      ))}
      <mesh position={[0, h, 0.16]}>
        <torusGeometry args={[1.08, 0.12, 8, 32, Math.PI]} />
        <meshStandardMaterial color={WOOD} roughness={0.5} />
      </mesh>
      {/* Gilded scrolls at the corners and the crown */}
      {([[-1.1, 0.25], [1.1, 0.25], [-1.1, h], [1.1, h], [0, h + 1.15]] as const).map(([x, y], k) => (
        <mesh key={k} position={[x, y, 0.3]}>
          <torusGeometry args={[0.14, 0.035, 8, 20, Math.PI * 1.6]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      {/* A giant keyhole on the door */}
      <group position={[0.55, 1.15, 0.14]}>
        <mesh>
          <circleGeometry args={[0.09, 20]} />
          <meshBasicMaterial color="#120d08" />
        </mesh>
        <mesh position={[0, -0.13, 0]}>
          <planeGeometry args={[0.08, 0.2]} />
          <meshBasicMaterial color="#120d08" />
        </mesh>
        <mesh position={[0, -0.02, -0.005]}>
          <circleGeometry args={[0.2, 24]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* A brass gear turning on the wall */}
      <group position={[-2.2, 2.7, 0.2]}>
        <Spin speed={0.6} motion={motion} axis="z">
          <mesh>
            <torusGeometry args={[0.38, 0.08, 8, 32]} />
            <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
          </mesh>
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2
            return (
              <mesh key={k} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.14, 0.1, 0.12]} />
                <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
              </mesh>
            )
          })}
          {[0, 1, 2].map((k) => (
            <mesh key={`s${k}`} rotation={[0, 0, (k * Math.PI) / 3]}>
              <boxGeometry args={[0.7, 0.05, 0.05]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
        </Spin>
      </group>
      {/* A curiosity under a bell jar, on a pedestal */}
      <group position={[2.3, 0, 0.6]}>
        <Pedestal position={[0, 0, 0]} height={1.05} size={0.55} colour="#2b2118" top={BRASS} />
        <mesh position={[0, 1.3, 0]}>
          <dodecahedronGeometry args={[0.14]} />
          <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.8} roughness={0.3} />
        </mesh>
        <BellJar y={1.07} radius={0.24} height={0.55} />
      </group>
    </>
  )
}

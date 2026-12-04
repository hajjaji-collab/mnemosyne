'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { BACK_LEFT, BACK_RIGHT, CENTRE, D, FRONT_LEFT, FRONT_RIGHT, Fern, H, Palm, Spin, W, type DecorProps } from './parts'

// Painted iron, like a Victorian glasshouse: a soft sage, not bare metal (bare metal renders near-black here).
const IRON = '#7d9a76'

/** Butterflies circling under the glass roof. Still under reduced motion. */
function Butterflies({ motion }: { motion: boolean }) {
  const group = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = motion ? clock.elapsedTime : 0
    g.children.forEach((b, k) => {
      const a = t * (0.3 + k * 0.05) + k * 1.7
      b.position.set(Math.cos(a) * (2 + k * 0.6), 3.1 + Math.sin(t * 1.3 + k) * 0.25, -0.8 + Math.sin(a) * (1.5 + k * 0.3))
      b.rotation.y = -a
      const flap = motion ? Math.sin(t * 14 + k) * 0.6 : 0.3
      b.children[0].rotation.x = flap
      b.children[1].rotation.x = -flap
    })
  })
  return (
    <group ref={group}>
      {['#c8913a', '#8e2b22', '#f0e4c8', '#c8913a', '#d97a4a'].map((c, k) => (
        <group key={k}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, 0, s * 0.06]}>
              <planeGeometry args={[0.1, 0.12]} />
              <meshStandardMaterial color={c} side={2} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** I. La serre: a 19th-century iron-and-glass greenhouse where memories grow among the ferns. */
export function Serre({ motion, glow }: DecorProps) {
  return (
    <>
      {/* Daylight through the glass */}
      <directionalLight position={[3, 8, 2]} intensity={1.6} color="#fff6e0" />

      {/* Glass vault: iron ribs spring from the walls above the frames and meet at the ceiling */}
      {[-4, -2, 0, 2, 4].map((z) => (
        <group key={z} position={[0, H - 1.25, z]} scale={[1, 0.18, 0.18]}>
          <mesh>
            <torusGeometry args={[W / 2 - 0.05, 0.3, 12, 96, Math.PI]} />
            <meshStandardMaterial color={IRON} metalness={0.1} roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Ridge beam and glazing bars along the length */}
      {[-4.5, -2.2, 0, 2.2, 4.5].map((x) => (
        <mesh key={x} position={[x, H - 0.08 - Math.abs(x) * 0.12, 0]}>
          <boxGeometry args={[0.06, 0.06, D]} />
          <meshStandardMaterial color={IRON} metalness={0.1} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, H - 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.4, D - 0.4]} />
        <meshPhysicalMaterial color="#dff1ee" transparent opacity={0.22} roughness={0.1} depthWrite={false} />
      </mesh>

      {/* Palms in the back corners, ferns at the front */}
      <Palm position={BACK_LEFT} height={2.9} />
      <Palm position={BACK_RIGHT} height={2.7} />
      <Fern position={FRONT_LEFT} scale={1.3} />
      <Fern position={FRONT_RIGHT} scale={1.3} />

      {/* Planters along the front wall, on both sides of the door */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.6, 0, D / 2 - 0.45]}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[3.4, 0.6, 0.6]} />
            <meshStandardMaterial color="#6b5a44" roughness={0.9} />
          </mesh>
          {Array.from({ length: 7 }, (_, k) => (
            <mesh key={k} position={[-1.45 + k * 0.48, 0.85, 0]} rotation={[0, k, (k % 2 ? 1 : -1) * 0.2]}>
              <coneGeometry args={[0.2, 0.7, 5]} />
              <meshStandardMaterial color={k % 2 ? '#4e6a3f' : '#6c8a4f'} flatShading />
            </mesh>
          ))}
        </group>
      ))}

      {/* Hanging fern baskets */}
      {[
        [-3, -0.5],
        [3, -0.5],
        [0, 3],
      ].map(([x, z], k) => (
        <group key={k} position={[x, H - 1, z]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 1, 4]} />
            <meshStandardMaterial color={IRON} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.26, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#8a6a44" side={2} />
          </mesh>
          {Array.from({ length: 6 }, (_, j) => {
            const a = (j / 6) * Math.PI * 2
            return (
              <mesh key={j} position={[Math.cos(a) * 0.22, -0.25, Math.sin(a) * 0.22]} rotation={[Math.PI + Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]}>
                <coneGeometry args={[0.07, 0.55, 4]} />
                <meshStandardMaterial color="#5f7d47" flatShading />
              </mesh>
            )
          })}
        </group>
      ))}

      {/* Central fountain, below the eye line */}
      <group position={CENTRE}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.1, 1.2, 0.44, 40]} />
          <meshStandardMaterial color="#e3dccd" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1, 40]} />
          <meshStandardMaterial color="#7fb3a6" metalness={0.3} roughness={0.08} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.14, 0.2, 0.35, 16]} />
          <meshStandardMaterial color="#e3dccd" />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.03, 0.06, 0.4, 8]} />
          <meshPhysicalMaterial color="#cfeee8" transparent opacity={0.5} />
        </mesh>
        <Spin speed={0.4} motion={motion}>
          <mesh position={[0, 1.02, 0]}>
            <icosahedronGeometry args={[0.12, 0]} />
            <meshBasicMaterial color={glow} wireframe toneMapped={false} />
          </mesh>
        </Spin>
        {[0, 1, 2, 3].map((k) => (
          <Fern key={k} position={[Math.cos((k * Math.PI) / 2 + 0.78) * 1.55, 0, Math.sin((k * Math.PI) / 2 + 0.78) * 1.55]} scale={0.6} />
        ))}
      </group>

      <Butterflies motion={motion} />
    </>
  )
}

'use client'

import { BACK_LEFT, BACK_RIGHT, Blink, CENTRE, D, FRONT_LEFT, FRONT_RIGHT, H, Spin, onFront, type DecorProps } from './parts'

/** A server rack with blinking lights. */
function Rack({ position, glow, motion, seed }: { position: [number, number, number]; glow: string; motion: boolean; seed: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.8, 2.2, 0.8]} />
        <meshStandardMaterial color="#1a1217" metalness={0.6} roughness={0.35} />
      </mesh>
      {Array.from({ length: 9 }, (_, row) => (
        <group key={row} position={[0, 0.35 + row * 0.22, 0.41]}>
          <mesh>
            <boxGeometry args={[0.7, 0.16, 0.01]} />
            <meshStandardMaterial color="#2a1f27" metalness={0.5} />
          </mesh>
          <Blink position={[0.25, 0, 0.01]} colour={row % 3 ? glow : '#9fe0a0'} speed={2 + ((seed + row) % 5)} phase={row + seed} motion={motion} />
          <Blink position={[0.18, 0, 0.01]} colour={glow} speed={3 + ((seed * row) % 4)} phase={row * 2} motion={motion} />
        </group>
      ))}
    </group>
  )
}

/** IV. Le cabinet des machines: Jacquard punch cards meet circuits and servers. */
export function Machines({ motion, glow, colour, frame }: DecorProps) {
  return (
    <>
      {/* Server racks in the back corners */}
      <Rack position={BACK_LEFT} glow={glow} motion={motion} seed={1} />
      <Rack position={[BACK_LEFT[0] + 0.85, 0, BACK_LEFT[2]]} glow={glow} motion={motion} seed={4} />
      <Rack position={BACK_RIGHT} glow={glow} motion={motion} seed={7} />
      <Rack position={[BACK_RIGHT[0] - 0.85, 0, BACK_RIGHT[2]]} glow={glow} motion={motion} seed={2} />

      {/* Front left: a Jacquard loom, the ancestor of programming, with its chain of punch cards */}
      <group position={FRONT_LEFT} rotation={[0, Math.PI / 4, 0]}>
        {[
          [-0.6, -0.35],
          [0.6, -0.35],
          [-0.6, 0.35],
          [0.6, 0.35],
        ].map(([x, z], k) => (
          <mesh key={k} position={[x, 1.1, z]}>
            <boxGeometry args={[0.08, 2.2, 0.08]} />
            <meshStandardMaterial color="#5a3d22" roughness={0.7} />
          </mesh>
        ))}
        {[0.8, 2.15].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[1.3, 0.08, 0.78]} />
            <meshStandardMaterial color="#5a3d22" roughness={0.7} />
          </mesh>
        ))}
        {Array.from({ length: 20 }, (_, k) => (
          <mesh key={k} position={[-0.55 + k * 0.058, 1.45, 0]}>
            <boxGeometry args={[0.006, 1.3, 0.006]} />
            <meshStandardMaterial color="#efe6d2" />
          </mesh>
        ))}
        {Array.from({ length: 8 }, (_, k) => (
          <mesh key={k} position={[0.72, 2.0 - k * 0.2, 0.2 + Math.sin(k) * 0.05]} rotation={[0, Math.PI / 2, 0.15 * (k % 2 ? 1 : -1)]}>
            <boxGeometry args={[0.5, 0.17, 0.01]} />
            <meshStandardMaterial color="#d9c8a8" />
          </mesh>
        ))}
      </group>

      {/* Front right: a vintage terminal on a desk, its green screen glowing */}
      <group position={FRONT_RIGHT} rotation={[0, (-3 * Math.PI) / 4, 0]}>
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[1.3, 0.06, 0.7]} />
          <meshStandardMaterial color="#3a2a30" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[1.2, 0.72, 0.6]} />
          <meshStandardMaterial color="#2a1f27" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.07, -0.05]}>
          <boxGeometry args={[0.6, 0.55, 0.5]} />
          <meshStandardMaterial color="#d9cfbf" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.09, 0.205]}>
          <planeGeometry args={[0.46, 0.36]} />
          <meshBasicMaterial color="#5fe08a" toneMapped={false} />
        </mesh>
        {Array.from({ length: 5 }, (_, k) => (
          <mesh key={k} position={[-0.12 + (k % 2) * 0.04, 1.2 - k * 0.06, 0.207]}>
            <planeGeometry args={[0.18 + ((k * 7) % 5) * 0.03, 0.015]} />
            <meshBasicMaterial color="#0f3b1e" toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, 0.79, 0.22]}>
          <boxGeometry args={[0.55, 0.04, 0.18]} />
          <meshStandardMaterial color="#cfc5b5" />
        </mesh>
        <pointLight position={[0, 1.1, 0.5]} color="#5fe08a" intensity={1.5} distance={2.5} />
      </group>

      {/* Centre: a plinth of punch-card memory, floating cubes far above it */}
      <group position={CENTRE}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[2, 0.8, 1.4]} />
          <meshStandardMaterial color="#1a1217" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.81, 0]}>
          <boxGeometry args={[2.04, 0.02, 1.44]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
        {Array.from({ length: 6 }, (_, k) => (
          <mesh key={k} position={[-0.75 + k * 0.3, 0.84, (k % 2) * 0.1 - 0.05]} rotation={[-Math.PI / 2, 0, k * 0.1 - 0.25]}>
            <planeGeometry args={[0.26, 0.5]} />
            <meshStandardMaterial color="#d9c8a8" />
          </mesh>
        ))}
        {[-0.7, -0.25, 0.25, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.5, 0.71]}>
            <boxGeometry args={[0.2, 0.36, 0.01]} />
            <meshBasicMaterial color={glow} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <group position={[0, 3.4, -0.8]}>
        <Spin speed={0.3} motion={motion}>
          {Array.from({ length: 10 }, (_, k) => {
            const a = (k / 10) * Math.PI * 2
            return (
              <mesh key={k} position={[Math.cos(a) * 1.2, Math.sin(k * 1.7) * 0.3, Math.sin(a) * 1.2]} rotation={[a, a, 0]}>
                <boxGeometry args={[0.22, 0.22, 0.22]} />
                <meshStandardMaterial color={k % 2 ? colour : '#2a1b2a'} emissive={glow} emissiveIntensity={k % 2 ? 0.7 : 0.15} />
              </mesh>
            )
          })}
        </Spin>
      </group>

      {/* Cable trays glowing along the ceiling */}
      {[-3, 3].map((x) => (
        <group key={x}>
          <mesh position={[x, H - 0.25, 0]}>
            <boxGeometry args={[0.3, 0.05, D - 0.4]} />
            <meshStandardMaterial color="#2a1f27" metalness={0.6} />
          </mesh>
          <mesh position={[x, H - 0.28, 0]}>
            <boxGeometry args={[0.02, 0.02, D - 0.4]} />
            <meshBasicMaterial color={glow} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Punch-card panels on the front wall, each side of the door */}
      {[-1, 1].map((s) => (
        <group key={s} position={onFront(s * 3.8, 1.9)} rotation={[0, Math.PI, 0]}>
          <mesh>
            <planeGeometry args={[3.2, 1.6]} />
            <meshStandardMaterial color="#d9c8a8" />
          </mesh>
          {Array.from({ length: 60 }, (_, k) => (
            <mesh key={k} position={[-1.45 + (k % 15) * 0.21, -0.6 + Math.floor(k / 15) * 0.4 + ((k * 13) % 3) * 0.08, 0.005]}>
              <planeGeometry args={[0.06, 0.12]} />
              <meshBasicMaterial color="#2a1f27" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Circuit traces on the floor around the plinth */}
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[Math.cos((k * Math.PI) / 2) * 2.2, 0.006, -0.8 + Math.sin((k * Math.PI) / 2) * 1.7]} rotation={[-Math.PI / 2, 0, (k * Math.PI) / 2]}>
          <planeGeometry args={[0.04, 1.2]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

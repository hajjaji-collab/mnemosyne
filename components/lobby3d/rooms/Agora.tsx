'use client'

import { BACK_LEFT, BACK_RIGHT, Bench, CENTRE, Column, D, FRONT_LEFT, FRONT_RIGHT, H, Olive, Spin, Sway, onFront, type DecorProps } from './parts'

const MARBLE = '#efe6d8'

/** V. L'agora: a public square of mosaics, posters and debates. */
export function Agora({ motion, glow, colour, frame }: DecorProps) {
  return (
    <>
      <directionalLight position={[2, 8, 4]} intensity={1.1} color="#fff0d8" />

      {/* Olive trees in the back corners, columns at the front */}
      <Olive position={BACK_LEFT} />
      <Olive position={BACK_RIGHT} />
      <Column position={FRONT_LEFT} colour={MARBLE} />
      <Column position={FRONT_RIGHT} colour={MARBLE} />

      {/* A portico on the front wall: two columns and a pediment over the door */}
      {[-1.6, 1.6].map((x) => (
        <Column key={x} position={[x, 0, D / 2 - 0.45]} colour={MARBLE} height={3.3} />
      ))}
      <mesh position={[0, 3.42, D / 2 - 0.45]}>
        <boxGeometry args={[4.2, 0.25, 0.8]} />
        <meshStandardMaterial color={MARBLE} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.85, D / 2 - 0.45]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1, 0.3]}>
        <cylinderGeometry args={[2.1, 2.1, 0.7, 3]} />
        <meshStandardMaterial color={MARBLE} roughness={0.6} />
      </mesh>

      {/* Crimson banners on the front wall, like a city in festival */}
      {[-4.6, 4.6].map((x, k) => (
        <group key={x} position={onFront(x, H - 0.35)}>
          <mesh position={[0, 0.02, -0.05]}>
            <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
            <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
          </mesh>
          <Sway amount={0.03} speed={0.9} phase={k} motion={motion} axis="z">
            <mesh position={[0, -1.1, -0.08]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.1, 2.2]} />
              <meshStandardMaterial color={colour} side={2} />
            </mesh>
            <mesh position={[0, -1.1, -0.085]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.1, 0.12]} />
              <meshStandardMaterial color={frame} metalness={0.5} side={2} />
            </mesh>
            <mesh position={[0, -2.3, -0.08]} rotation={[0, Math.PI, Math.PI]}>
              <circleGeometry args={[0.32, 3]} />
              <meshStandardMaterial color={colour} side={2} />
            </mesh>
          </Sway>
        </group>
      ))}

      {/* The amphitheatre of steps where people debate, with a glowing speaker's spot */}
      <group position={CENTRE}>
        {[1.8, 1.35, 0.9].map((r, k) => (
          <mesh key={r} position={[0, 0.1 + k * 0.2, 0]}>
            <cylinderGeometry args={[r, r, 0.2 + k * 0.2, 56]} />
            <meshStandardMaterial color={k % 2 ? '#e9d6c4' : '#d7bfa6'} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.56, 48]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
        {/* A lectern */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 0.45, 12]} />
          <meshStandardMaterial color="#5a3d22" />
        </mesh>
        <mesh position={[0, 1.08, 0.05]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.4, 0.03, 0.3]} />
          <meshStandardMaterial color="#5a3d22" />
        </mesh>
        <Spin speed={0.2} motion={motion}>
          {Array.from({ length: 6 }, (_, k) => {
            const a = (k / 6) * Math.PI * 2
            return (
              <mesh key={k} position={[Math.cos(a) * 1.55, 0.52, Math.sin(a) * 1.55]}>
                <sphereGeometry args={[0.05, 12, 8]} />
                <meshBasicMaterial color={glow} toneMapped={false} />
              </mesh>
            )
          })}
        </Spin>
      </group>

      {/* Marble benches facing the amphitheatre */}
      <Bench position={[-3.6, 0, 2.4]} rotationY={0.4} seat={MARBLE} legs="#d7c6ae" />
      <Bench position={[3.6, 0, 2.4]} rotationY={-0.4} seat={MARBLE} legs="#d7c6ae" />

      {/* Hanging bronze lamps */}
      {[
        [-3, -2],
        [3, -2],
        [0, 1.8],
      ].map(([x, z], k) => (
        <group key={k} position={[x, H - 0.9, z]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.9, 4]} />
            <meshStandardMaterial color="#3b2a1c" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.22, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} side={2} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.06, 12, 8]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
}

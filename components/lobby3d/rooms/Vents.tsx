'use client'

import { BACK_LEFT, BACK_RIGHT, CENTRE, D, FRONT_LEFT, FRONT_RIGHT, H, Pedestal, Spin, Sway, W, type DecorProps } from './parts'

/** II. Le pavillon des vents: an Art déco pavilion of sky, sun and wind. */
export function Vents({ motion, glow, frame }: DecorProps) {
  return (
    <>
      <directionalLight position={[-4, 8, 3]} intensity={1.2} color="#fff4dc" />

      {/* A painted sky on the ceiling: an Art déco sun with rays */}
      <group position={[0, H - 0.02, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <circleGeometry args={[0.9, 48]} />
          <meshBasicMaterial color="#e9b65a" toneMapped={false} />
        </mesh>
        {Array.from({ length: 16 }, (_, k) => (
          <mesh key={k} rotation={[0, 0, (k / 16) * Math.PI * 2]} position={[0, 0, 0.002]}>
            <planeGeometry args={[0.06, k % 2 ? 4.2 : 3]} />
            <meshBasicMaterial color={k % 2 ? '#e9b65a' : frame} transparent opacity={0.55} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* Clouds drifting under the ceiling */}
      <Spin speed={0.025} motion={motion}>
        {[
          [-3.5, 3.85, -2.5],
          [3, 3.95, 1.5],
          [-1.5, 4.05, 3],
          [4.5, 3.8, -3],
        ].map((p, k) => (
          <group key={k} position={p as [number, number, number]}>
            {[0, 0.42, -0.42, 0.2].map((dx, j) => (
              <mesh key={j} position={[dx, j === 0 ? 0.12 : j === 3 ? 0.2 : 0, j === 3 ? 0.2 : 0]}>
                <sphereGeometry args={[j === 0 ? 0.45 : 0.34, 16, 12]} />
                <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
              </mesh>
            ))}
          </group>
        ))}
      </Spin>

      {/* Sails hanging from the ceiling, swaying in a draught */}
      {[-4.5, -1.5, 1.5, 4.5].map((x, k) => (
        <group key={x} position={[x, H - 0.15, 2.8]} rotation={[0, x * 0.12, 0]}>
          <Sway amount={0.12} speed={0.8} phase={k} motion={motion} axis="x">
            <mesh position={[0, -0.55, 0]} rotation={[0, 0, k % 2 ? Math.PI : 0]}>
              <circleGeometry args={[0.6, 3]} />
              <meshStandardMaterial color={k % 2 ? '#f3efe6' : '#3a6380'} side={2} />
            </mesh>
          </Sway>
        </group>
      ))}

      {/* A model wind farm on a low plinth, under the eye line */}
      <group position={CENTRE}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[3, 0.4, 1.4]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.9, 1.3]} />
          <meshStandardMaterial color="#9fb29a" />
        </mesh>
        {[-1, -0.35, 0.3, 0.95].map((x, k) => (
          <group key={x} position={[x, 0.42, k % 2 ? 0.25 : -0.2]}>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.012, 0.025, 0.6, 8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <group position={[0, 0.6, 0.03]}>
              <Spin speed={1.4 + k * 0.25} motion={motion} axis="z">
                {[0, 1, 2].map((b) => (
                  <mesh key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
                    <boxGeometry args={[0.025, 0.42, 0.008]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                ))}
              </Spin>
            </group>
          </group>
        ))}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.04, 64]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
      </group>

      {/* Back left: an anemometer */}
      <group position={BACK_LEFT}>
        <Pedestal position={[0, 0, 0]} height={0.9} colour="#e9e4da" top={frame} />
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.4, 8]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
        <group position={[0, 2.3, 0]}>
          <Spin speed={2.2} motion={motion}>
            {[0, 1, 2].map((k) => (
              <group key={k} rotation={[0, (k * Math.PI * 2) / 3, 0]}>
                <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.44, 6]} />
                  <meshStandardMaterial color={frame} metalness={0.8} />
                </mesh>
                <mesh position={[0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <sphereGeometry args={[0.07, 12, 8, 0, Math.PI]} />
                  <meshStandardMaterial color={frame} metalness={0.8} side={2} />
                </mesh>
              </group>
            ))}
          </Spin>
        </group>
      </group>

      {/* Back right: a weather vane with its compass letters */}
      <group position={BACK_RIGHT}>
        <Pedestal position={[0, 0, 0]} height={0.9} colour="#e9e4da" top={frame} />
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.4, 8]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
        {[0, 1].map((k) => (
          <mesh key={k} position={[0, 2.05, 0]} rotation={[0, (k * Math.PI) / 2, 0]}>
            <boxGeometry args={[0.6, 0.015, 0.015]} />
            <meshStandardMaterial color={frame} metalness={0.8} />
          </mesh>
        ))}
        <group position={[0, 2.3, 0]}>
          <Sway amount={0.6} speed={0.35} motion={motion} axis="y">
            <mesh>
              <boxGeometry args={[0.7, 0.02, 0.02]} />
              <meshStandardMaterial color={frame} metalness={0.8} />
            </mesh>
            <mesh position={[0.38, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.06, 0.14, 4]} />
              <meshStandardMaterial color={frame} metalness={0.8} />
            </mesh>
            <mesh position={[-0.32, 0, 0]}>
              <boxGeometry args={[0.16, 0.14, 0.01]} />
              <meshStandardMaterial color={frame} metalness={0.8} />
            </mesh>
          </Sway>
        </group>
      </group>

      {/* Front left: a solar panel on its stand */}
      <group position={FRONT_LEFT}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 1, 8]} />
          <meshStandardMaterial color="#8a8780" metalness={0.6} />
        </mesh>
        <group position={[0, 1.05, 0]} rotation={[-0.6, 0.6, 0]}>
          <mesh>
            <boxGeometry args={[1.2, 0.04, 0.8]} />
            <meshStandardMaterial color="#c9c4ba" metalness={0.5} />
          </mesh>
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[-0.45 + (k % 4) * 0.3, 0.025, -0.25 + Math.floor(k / 4) * 0.25]}>
              <boxGeometry args={[0.27, 0.01, 0.22]} />
              <meshStandardMaterial color="#25385a" metalness={0.7} roughness={0.2} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Front right: a globe wrapped in its wind currents */}
      <group position={FRONT_RIGHT}>
        <Pedestal position={[0, 0, 0]} height={0.8} colour="#e9e4da" />
        <group position={[0, 1.3, 0]}>
          <Spin speed={0.3} motion={motion}>
            <mesh>
              <sphereGeometry args={[0.36, 32, 16]} />
              <meshStandardMaterial color="#3a6380" roughness={0.5} />
            </mesh>
            {[0.3, -0.5, 1.1].map((r, k) => (
              <mesh key={k} rotation={[Math.PI / 2 + r, r, 0]}>
                <torusGeometry args={[0.45 + k * 0.05, 0.008, 6, 64]} />
                <meshBasicMaterial color={glow} toneMapped={false} />
              </mesh>
            ))}
          </Spin>
        </group>
      </group>

      {/* Wave frieze on the front wall, Art déco style: half-circles alternating up and down */}
      {[0, 1].map((row) => (
        <group key={row} position={[0, 3.05 + row * 0.32, D / 2 - 0.1]}>
          {Array.from({ length: 36 }, (_, k) => (
            <mesh key={k} position={[-W / 2 + 0.25 + k * 0.38 + row * 0.19, 0, 0]} rotation={[0, 0, (k + row) % 2 ? Math.PI : 0]}>
              <torusGeometry args={[0.19, 0.025, 6, 16, Math.PI]} />
              <meshStandardMaterial color="#3a6380" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

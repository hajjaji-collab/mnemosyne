'use client'

import { useEffect, useMemo } from 'react'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { BACK_LEFT, BACK_RIGHT, CENTRE, D, FRONT_LEFT, FRONT_RIGHT, H, Pedestal, Spin, W, type DecorProps } from './parts'

/** The night sky seen through the open dome. */
function Sky() {
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const pts: number[] = []
    let s = 11
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let k = 0; k < 1400; k++) {
      const theta = r() * Math.PI * 2
      const y = 0.05 + r() * 0.95
      const rad = Math.sqrt(1 - y * y)
      pts.push(Math.cos(theta) * rad * 16, H + y * 10, Math.sin(theta) * rad * 16)
    }
    g.setAttribute('position', new Float32BufferAttribute(pts, 3))
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#ffffff" size={0.07} sizeAttenuation toneMapped={false} fog={false} />
    </points>
  )
}

/** III. L'observatoire: an old observatory of brass circles, open on the sky of 2046. */
export function Observatoire({ motion, glow, frame }: DecorProps) {
  const brass = <meshStandardMaterial color={frame} metalness={0.9} roughness={0.28} />
  return (
    <>
      <Sky />
      <ambientLight intensity={0.25} color="#8fa6e0" />

      {/* Dome ribs over the open roof */}
      {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((r) => (
        <group key={r} position={[0, H, -0.5]} rotation={[0, r, 0]} scale={[1, 0.55, 0.75]}>
          <mesh>
            <torusGeometry args={[W / 2 - 0.2, 0.05, 6, 48, Math.PI]} />
            {brass}
          </mesh>
        </group>
      ))}

      {/* Armillary sphere floating above the room */}
      <group position={[0, 3.6, -0.8]}>
        <Spin speed={0.22} motion={motion}>
          {[0, Math.PI / 3, -Math.PI / 3].map((r) => (
            <mesh key={r} rotation={[Math.PI / 2, r, 0]}>
              <torusGeometry args={[0.6, 0.018, 8, 64]} />
              {brass}
            </mesh>
          ))}
          <mesh rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.78, 0.014, 8, 64]} />
            {brass}
          </mesh>
        </Spin>
        <mesh>
          <sphereGeometry args={[0.14, 24, 16]} />
          <meshBasicMaterial color="#ffd27a" toneMapped={false} />
        </mesh>
        <pointLight color="#ffd27a" intensity={6} distance={9} />
      </group>

      {/* Orrery on a round table, under the eye line */}
      <group position={CENTRE}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.95, 1.05, 0.8, 40]} />
          <meshStandardMaterial color="#1c2130" metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.81, 0]}>
          <cylinderGeometry args={[1, 1, 0.03, 40]} />
          {brass}
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <sphereGeometry args={[0.13, 24, 16]} />
          <meshBasicMaterial color="#ffc861" toneMapped={false} />
        </mesh>
        {[
          [0.35, 0.04, '#b9a58a', 1.6],
          [0.55, 0.06, '#7f9de0', 1],
          [0.75, 0.05, '#c86b4a', 0.7],
          [0.92, 0.08, '#d9b58a', 0.4],
        ].map(([r, size, c, speed], k) => (
          <Spin key={k} speed={speed as number} motion={motion}>
            <mesh position={[r as number, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.004, 0.004, (r as number) * 2, 4]} />
              {brass}
            </mesh>
            <mesh position={[r as number, 0.92, 0]}>
              <sphereGeometry args={[size as number, 16, 12]} />
              <meshStandardMaterial color={c as string} />
            </mesh>
          </Spin>
        ))}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.56, 64]} />
          {brass}
        </mesh>
      </group>

      {/* Front left: a brass telescope on its tripod, aimed at the dome */}
      <group position={FRONT_LEFT}>
        {[0, 1, 2].map((k) => {
          const a = (k / 3) * Math.PI * 2
          return (
            <mesh key={k} position={[Math.cos(a) * 0.3, 0.65, Math.sin(a) * 0.3]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}>
              <cylinderGeometry args={[0.02, 0.025, 1.35, 6]} />
              <meshStandardMaterial color="#3b2a1c" />
            </mesh>
          )
        })}
        <group position={[0, 1.35, 0]} rotation={[0.9, -0.6, 0]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 1.5, 20]} />
            {brass}
          </mesh>
          <mesh position={[0, 1.16, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 20]} />
            <meshStandardMaterial color="#1c2130" />
          </mesh>
        </group>
      </group>

      {/* Back left: the Moon on a stand */}
      <group position={BACK_LEFT}>
        <Pedestal position={[0, 0, 0]} height={0.9} colour="#1c2130" top={frame} />
        <Spin speed={0.15} motion={motion}>
          <mesh position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.4, 32, 16]} />
            <meshStandardMaterial color="#c9c6bd" roughness={1} flatShading />
          </mesh>
        </Spin>
      </group>

      {/* Back right: a celestial globe in a brass meridian */}
      <group position={BACK_RIGHT}>
        <Pedestal position={[0, 0, 0]} height={0.9} colour="#1c2130" top={frame} />
        <group position={[0, 1.35, 0]} rotation={[0, 0, 0.4]}>
          <Spin speed={0.25} motion={motion}>
            <mesh>
              <sphereGeometry args={[0.36, 32, 16]} />
              <meshStandardMaterial color="#2b4a8b" roughness={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.37, 16, 10]} />
              <meshStandardMaterial color={frame} wireframe />
            </mesh>
          </Spin>
          <mesh>
            <torusGeometry args={[0.44, 0.015, 6, 48]} />
            {brass}
          </mesh>
        </group>
      </group>

      {/* Front right: the astronomer's desk, an open logbook and a lamp */}
      <group position={FRONT_RIGHT} rotation={[0, (-3 * Math.PI) / 4, 0]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[1.2, 0.06, 0.6]} />
          <meshStandardMaterial color="#3b2a1c" roughness={0.6} />
        </mesh>
        {[
          [-0.55, -0.25],
          [0.55, -0.25],
          [-0.55, 0.25],
          [0.55, 0.25],
        ].map(([x, z], k) => (
          <mesh key={k} position={[x, 0.36, z]}>
            <boxGeometry args={[0.05, 0.72, 0.05]} />
            <meshStandardMaterial color="#2b1e14" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.13, 0.8, 0]} rotation={[-Math.PI / 2, s * 0.12, 0]}>
            <planeGeometry args={[0.25, 0.34]} />
            <meshStandardMaterial color="#efe6d2" side={2} />
          </mesh>
        ))}
        <mesh position={[0.42, 0.95, -0.1]}>
          <cylinderGeometry args={[0.01, 0.06, 0.35, 12]} />
          {brass}
        </mesh>
        <mesh position={[0.42, 1.15, -0.1]}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
        </mesh>
        <pointLight position={[0.42, 1.25, -0.1]} color="#ffd9a0" intensity={2} distance={3} />
      </group>

      {/* A brass meridian line across the floor */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.05, D - 0.4]} />
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
    </>
  )
}

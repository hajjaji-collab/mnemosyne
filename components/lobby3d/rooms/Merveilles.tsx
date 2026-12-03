'use client'

import { BACK_LEFT, BACK_RIGHT, BellJar, CENTRE, D, FRONT_LEFT, FRONT_RIGHT, H, Pedestal, Spin, Sway, type DecorProps } from './parts'

const WALNUT = '#3b2614'

/** A grandfather clock with a swinging pendulum. */
function Clock({ motion, frame }: { motion: boolean; frame: string }) {
  return (
    <group>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.6, 2.2, 0.4]} />
        <meshStandardMaterial color={WALNUT} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <boxGeometry args={[0.7, 0.2, 0.46]} />
        <meshStandardMaterial color={WALNUT} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.85, 0.205]}>
        <circleGeometry args={[0.22, 32]} />
        <meshStandardMaterial color="#efe6d2" />
      </mesh>
      <mesh position={[0, 1.85, 0.206]}>
        <ringGeometry args={[0.2, 0.22, 32]} />
        <meshStandardMaterial color={frame} metalness={0.8} />
      </mesh>
      <group position={[0, 1.85, 0.21]}>
        <Spin speed={-0.5} motion={motion} axis="z">
          <mesh position={[0, 0.07, 0]}>
            <planeGeometry args={[0.015, 0.15]} />
            <meshBasicMaterial color="#1d1a14" />
          </mesh>
        </Spin>
        <mesh position={[0.05, 0, 0]}>
          <planeGeometry args={[0.1, 0.015]} />
          <meshBasicMaterial color="#1d1a14" />
        </mesh>
      </group>
      <mesh position={[0, 1.05, 0.201]}>
        <planeGeometry args={[0.34, 0.9]} />
        <meshStandardMaterial color="#1a1109" />
      </mesh>
      <group position={[0, 1.45, 0.22]}>
        <Sway amount={0.25} speed={2.5} motion={motion}>
          <mesh position={[0, -0.3, 0]}>
            <boxGeometry args={[0.012, 0.6, 0.01]} />
            <meshStandardMaterial color={frame} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
            <meshStandardMaterial color={frame} metalness={0.9} roughness={0.2} />
          </mesh>
        </Sway>
      </group>
    </group>
  )
}

/** A wall cabinet of shelves full of curiosities. */
function Shelves({ glow, frame }: { glow: string; frame: string }) {
  const things = ['shell', 'egg', 'gem', 'skull', 'coral', 'gem', 'egg', 'shell', 'coral']
  return (
    <group>
      <mesh position={[0, 1.4, -0.2]}>
        <boxGeometry args={[2.4, 2.8, 0.04]} />
        <meshStandardMaterial color="#2a1c10" />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 1.4, 0]}>
          <boxGeometry args={[0.06, 2.8, 0.42]} />
          <meshStandardMaterial color={WALNUT} />
        </mesh>
      ))}
      {[0.05, 0.75, 1.45, 2.15, 2.8].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[2.4, 0.05, 0.42]} />
          <meshStandardMaterial color={WALNUT} />
        </mesh>
      ))}
      {things.map((kind, k) => {
        const x = -0.8 + (k % 3) * 0.8
        const y = 0.75 + Math.floor(k / 3) * 0.7 + 0.14
        return (
          <mesh key={k} position={[x, y, 0]} rotation={[0.3 * k, k, 0]}>
            {kind === 'shell' ? (
              <coneGeometry args={[0.1, 0.24, 7]} />
            ) : kind === 'egg' ? (
              <sphereGeometry args={[0.09, 16, 12]} />
            ) : kind === 'gem' ? (
              <octahedronGeometry args={[0.1, 0]} />
            ) : kind === 'skull' ? (
              <dodecahedronGeometry args={[0.1, 0]} />
            ) : (
              <torusKnotGeometry args={[0.07, 0.02, 48, 6]} />
            )}
            <meshStandardMaterial
              color={kind === 'gem' ? glow : kind === 'coral' ? '#c86b4a' : kind === 'skull' ? '#e9dfc8' : frame}
              metalness={kind === 'gem' ? 0.4 : 0.2}
              emissive={kind === 'gem' ? glow : '#000000'}
              emissiveIntensity={kind === 'gem' ? 0.4 : 0}
              flatShading
            />
          </mesh>
        )
      })}
    </group>
  )
}

/** VI. La chambre des merveilles: a cabinet of curiosities in walnut and brass. */
export function Merveilles({ motion, glow, frame }: DecorProps) {
  return (
    <>
      {/* The chandelier: a brass ring of candles */}
      <group position={[0, H - 0.9, -0.3]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.9, 4]} />
          <meshStandardMaterial color={frame} metalness={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.03, 8, 48]} />
          <meshStandardMaterial color={frame} metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color={frame} metalness={0.9} roughness={0.25} />
        </mesh>
        {Array.from({ length: 10 }, (_, k) => {
          const a = (k / 10) * Math.PI * 2
          return (
            <group key={k} position={[Math.cos(a) * 0.7, 0.08, Math.sin(a) * 0.7]}>
              <mesh>
                <cylinderGeometry args={[0.025, 0.025, 0.16, 8]} />
                <meshStandardMaterial color="#f3ead6" />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <coneGeometry args={[0.02, 0.06, 6]} />
                <meshBasicMaterial color="#ffcf7a" toneMapped={false} />
              </mesh>
            </group>
          )
        })}
        <pointLight color="#ffcf7a" intensity={9} distance={11} />
      </group>

      {/* A stuffed crocodile hanging from the ceiling, the classic of every cabinet */}
      <group position={[0, H - 0.45, 2.6]} rotation={[0, 0.3, 0]}>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.4, 4]} />
            <meshStandardMaterial color="#1a1109" />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.13, 1, 4, 10]} />
          <meshStandardMaterial color="#4a5236" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.85, -0.02, 0]}>
          <boxGeometry args={[0.45, 0.12, 0.18]} />
          <meshStandardMaterial color="#4a5236" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[-1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.1, 0.8, 6]} />
          <meshStandardMaterial color="#4a5236" roughness={0.9} flatShading />
        </mesh>
        {[-0.35, 0.35].map((x) =>
          [-1, 1].map((s) => (
            <mesh key={`${x}${s}`} position={[x, -0.12, s * 0.15]} rotation={[s * 0.6, 0, 0]}>
              <boxGeometry args={[0.06, 0.18, 0.05]} />
              <meshStandardMaterial color="#4a5236" />
            </mesh>
          )),
        )}
      </group>

      {/* Bell jars in the back corners */}
      {[BACK_LEFT, BACK_RIGHT].map((p, k) => (
        <group key={k} position={p}>
          <Pedestal position={[0, 0, 0]} height={1} colour={WALNUT} top={frame} />
          <Spin speed={0.5 + k * 0.3} motion={motion}>
            <mesh position={[0, 1.3, 0]}>
              {k === 0 ? <torusKnotGeometry args={[0.1, 0.035, 64, 8]} /> : <icosahedronGeometry args={[0.14, 0]} />}
              <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.5} metalness={0.5} />
            </mesh>
          </Spin>
          <BellJar y={1.04} />
        </group>
      ))}

      {/* Front left: the clock whose hand turns the wrong way */}
      <group position={FRONT_LEFT} rotation={[0, Math.PI * 0.75, 0]}>
        <Clock motion={motion} frame={frame} />
      </group>

      {/* Front right: a brass globe */}
      <group position={FRONT_RIGHT}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.05, 0.28, 1, 12]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
        <group position={[0, 1.35, 0]} rotation={[0, 0, 0.4]}>
          <Spin speed={0.3} motion={motion}>
            <mesh>
              <sphereGeometry args={[0.36, 32, 16]} />
              <meshStandardMaterial color="#c9a46a" roughness={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.37, 14, 10]} />
              <meshStandardMaterial color="#5a3d22" wireframe />
            </mesh>
          </Spin>
          <mesh>
            <torusGeometry args={[0.44, 0.015, 6, 48]} />
            <meshStandardMaterial color={frame} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Cabinets of shelves on the front wall, each side of the door */}
      {[-3.6, 3.6].map((x) => (
        <group key={x} position={[x, 0, D / 2 - 0.3]} rotation={[0, Math.PI, 0]}>
          <Shelves glow={glow} frame={frame} />
        </group>
      ))}

      {/* Centre: a low glass vitrine of small wonders */}
      <group position={CENTRE}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[2.2, 0.8, 1]} />
          <meshStandardMaterial color={WALNUT} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.81, 0]}>
          <boxGeometry args={[2.26, 0.03, 1.06]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[2.1, 0.32, 0.9]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.14} roughness={0.05} depthWrite={false} />
        </mesh>
        {[-0.7, -0.25, 0.25, 0.7].map((x, k) => (
          <mesh key={x} position={[x, 0.92, 0]} rotation={[k, k * 2, 0]}>
            {k % 2 ? <sphereGeometry args={[0.08, 16, 12]} /> : <tetrahedronGeometry args={[0.1, 0]} />}
            <meshStandardMaterial color={k === 2 ? glow : frame} metalness={0.8} roughness={0.25} emissive={glow} emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>

      {/* A worn carpet under the vitrine */}
      <mesh position={[0, 0.006, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3]} />
        <meshStandardMaterial color="#6b2a20" roughness={1} />
      </mesh>
      <mesh position={[0, 0.008, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.32, 4, 1]} />
        <meshStandardMaterial color={frame} />
      </mesh>
    </>
  )
}

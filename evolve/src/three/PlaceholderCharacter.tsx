import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const BODY = '#c9ced8'
const ACCENT = '#d6ad59'
const SKIN = '#dcbb9c'

function Limb({
  position,
  rotation,
  length,
  radius,
  color,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  length: number
  radius: number
  color: string
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow={false}>
      <capsuleGeometry args={[radius, length, 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.9} metalness={0.02} />
    </mesh>
  )
}

/**
 * Temporary procedural humanoid (~1.7 units tall) used until a real
 * GLB character asset is available. Stylized primitives only — not
 * the final character design.
 */
export default function PlaceholderCharacter() {
  const group = useRef<THREE.Group>(null)
  const reduced = usePrefersReducedMotion()

  // Subtle idle breathing sway; disabled under reduced motion.
  useFrame(({ clock }) => {
    if (!group.current || reduced) return
    group.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.012
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.04
  })

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* legs — bottoms rest on the platform surface at y = 0 */}
      <Limb position={[-0.11, 0.42, 0]} length={0.7} radius={0.075} color={BODY} />
      <Limb position={[0.11, 0.42, 0]} length={0.7} radius={0.075} color={BODY} />
      {/* torso */}
      <mesh position={[0, 1.05, 0]}>
        <capsuleGeometry args={[0.19, 0.42, 6, 14]} />
        <meshStandardMaterial color={BODY} roughness={0.9} metalness={0.02} />
      </mesh>
      {/* chest accent trim */}
      <mesh position={[0, 1.12, 0]}>
        <torusGeometry args={[0.2, 0.015, 8, 24]} />
        <meshStandardMaterial
          color={ACCENT}
          roughness={0.4}
          metalness={0.5}
          emissive={ACCENT}
          emissiveIntensity={0.15}
        />
      </mesh>
      {/* arms */}
      <Limb
        position={[-0.32, 1.12, 0]}
        rotation={[0, 0, 0.18]}
        length={0.55}
        radius={0.06}
        color={BODY}
      />
      <Limb
        position={[0.32, 1.12, 0]}
        rotation={[0, 0, -0.18]}
        length={0.55}
        radius={0.06}
        color={BODY}
      />
      {/* head */}
      <mesh position={[0, 1.52, 0]}>
        <sphereGeometry args={[0.16, 20, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.85} />
      </mesh>
      {/* hood / hair cap */}
      <mesh position={[0, 1.56, -0.01]} scale={[1, 0.75, 1]}>
        <sphereGeometry args={[0.165, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={BODY} roughness={0.9} />
      </mesh>
    </group>
  )
}

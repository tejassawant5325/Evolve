import { OrbitControls } from '@react-three/drei'

const TARGET: [number, number, number] = [0, 0.85, 0]

/**
 * Technical orbit controls: drag to rotate, scroll/pinch to zoom.
 * Vertical rotation and zoom are clamped so the camera stays framed
 * on the character and cannot go under the platform.
 */
export default function CharacterControls() {
  return (
    <OrbitControls
      makeDefault
      target={TARGET}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={1.7}
      maxDistance={5.5}
      minPolarAngle={0.55}
      maxPolarAngle={1.45}
      zoomSpeed={0.9}
    />
  )
}

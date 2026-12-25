import { Component, Suspense, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import type { CharacterAssetConfig } from '../data/characterAssets'
import CharacterScene from './CharacterScene'
import { supportsWebGL } from './webgl'

function LoadingOverlay() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <p className="rounded-md border border-border bg-surface-elevated/90 px-4 py-2 text-small text-text-secondary">
        Loading character… {Math.round(progress)}%
      </p>
    </div>
  )
}

/** Static non-WebGL / error fallback — keeps character info accessible. */
export function CharacterFallback({ reason }: { reason?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg border border-border bg-surface text-center">
      <p className="text-small font-medium text-text-secondary">
        3D character view unavailable
      </p>
      <p className="max-w-xs text-caption text-text-secondary">
        {reason ??
          'Your browser or device does not support WebGL rendering. All character progression remains available in the panels below.'}
      </p>
    </div>
  )
}

interface BoundaryProps {
  fallback: ReactNode
  children: ReactNode
}

interface BoundaryState {
  hasError: boolean
}

/** Catches WebGL/GLTF runtime errors so they never crash the app. */
class CanvasErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    console.error('[CharacterCanvas] rendering error:', error)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

interface CharacterCanvasProps {
  asset: CharacterAssetConfig
  className?: string
  /** Accessible description of the 3D view for assistive tech. */
  label?: string
}

/**
 * Responsive, lazily-mountable R3F canvas. Renders a static fallback when
 * WebGL is unavailable or a rendering error occurs.
 */
export default function CharacterCanvas({
  asset,
  className = '',
  label = 'Interactive 3D character viewer',
}: CharacterCanvasProps) {
  const webgl = supportsWebGL()

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative h-[420px] w-full overflow-hidden rounded-xl border border-border bg-bg bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(214,173,89,0.10),transparent_70%)] ${className}`}
    >
      {webgl ? (
        <CanvasErrorBoundary
          fallback={<CharacterFallback reason="The 3D viewer failed to initialize." />}
        >
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 1.2, 3.0], fov: 38, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            className="!absolute inset-0"
          >
            <Suspense fallback={null}>
              <CharacterScene asset={asset} />
            </Suspense>
          </Canvas>
          <LoadingOverlay />
        </CanvasErrorBoundary>
      ) : (
        <CharacterFallback />
      )}
    </div>
  )
}

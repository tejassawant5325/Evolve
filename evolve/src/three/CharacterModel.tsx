import { Suspense } from 'react'
import { Center, useGLTF } from '@react-three/drei'
import type { CharacterAssetConfig } from '../data/characterAssets'
import PlaceholderCharacter from './PlaceholderCharacter'

/** Loads a configured GLB/GLTF via drei's cached loader. */
function GlbCharacter({ asset }: { asset: CharacterAssetConfig }) {
  const { scene } = useGLTF(asset.modelUrl!)
  return (
    <group position={asset.position} scale={asset.scale}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  )
}

interface CharacterModelProps {
  asset: CharacterAssetConfig
}

/**
 * Renders the configured character asset. Falls back to the procedural
 * placeholder when no model URL is configured. GLB loading errors
 * propagate to the surrounding error boundary.
 */
export default function CharacterModel({ asset }: CharacterModelProps) {
  if (!asset.modelUrl) return <PlaceholderCharacter />
  return (
    <Suspense fallback={null}>
      <GlbCharacter asset={asset} />
    </Suspense>
  )
}

import type { CharacterAssetConfig } from '../data/characterAssets'
import CharacterControls from './CharacterControls'
import CharacterModel from './CharacterModel'
import SceneLighting from './SceneLighting'

const PLATFORM_COLOR = '#1d2027'
const PLATFORM_TRIM = '#d6ad59'

interface CharacterSceneProps {
  asset: CharacterAssetConfig
}

/** Contents of the character Canvas: backdrop, lighting, platform, model. */
export default function CharacterScene({ asset }: CharacterSceneProps) {
  return (
    <>
      {/* transparent clear — the wrapper's CSS gradient shows through */}
      <fog attach="fog" args={['#101114', 8, 16]} />

      <SceneLighting />

      {/* display platform */}
      <mesh position={[0, -0.05, 0]} receiveShadow={false}>
        <cylinderGeometry args={[0.85, 0.95, 0.1, 48]} />
        <meshStandardMaterial color={PLATFORM_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 0.85, 48]} />
        <meshStandardMaterial
          color={PLATFORM_TRIM}
          roughness={0.4}
          metalness={0.5}
          emissive={PLATFORM_TRIM}
          emissiveIntensity={0.2}
        />
      </mesh>

      <CharacterModel asset={asset} />
      <CharacterControls />
    </>
  )
}

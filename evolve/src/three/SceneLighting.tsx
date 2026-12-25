/**
 * EVOLVE scene lighting: bright neutral hemisphere base, warm key light,
 * subtle cool fill and a gold rim light from behind for edge definition.
 */
export default function SceneLighting() {
  return (
    <>
      <hemisphereLight args={['#a89a72', '#1a1c22', 0.95]} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.1}
        color="#ffe3b8"
      />
      <directionalLight
        position={[-4, 2.5, -2]}
        intensity={0.4}
        color="#8fb4d9"
      />
      {/* rim light from behind for silhouette separation */}
      <directionalLight
        position={[-1.5, 3.5, -4]}
        intensity={0.9}
        color="#e8c87a"
      />
    </>
  )
}

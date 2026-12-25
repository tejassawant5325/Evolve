import { useState } from 'react'
import CharacterCanvas from '../three/CharacterCanvas'
import { CHARACTER_ASSETS } from '../data/characterAssets'

const assetList = Object.values(CHARACTER_ASSETS)

/**
 * Development-only 3D character studio for testing assets, camera,
 * lighting and performance. Routed at /dev/character-studio and only
 * registered when import.meta.env.DEV is true.
 */
export default function CharacterStudioPage() {
  const [assetId, setAssetId] = useState(assetList[0]?.id ?? 'placeholder')
  const asset = CHARACTER_ASSETS[assetId] ?? CHARACTER_ASSETS.placeholder

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-caption font-medium uppercase tracking-widest text-accent">
          Dev Preview
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-text">
          Character Studio
        </h1>
        <p className="mt-2 max-w-xl text-small text-text-secondary">
          Technical sandbox for the 3D rendering foundation. Drag to orbit,
          scroll to zoom. Not part of the production navigation.
        </p>
      </header>

      <CharacterCanvas
        asset={asset}
        label={`3D character preview: ${asset.label}`}
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-small text-text-secondary">Asset:</span>
        {assetList.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAssetId(a.id)}
            className={`rounded-md border px-3 py-1.5 text-small transition-colors ${
              a.id === asset.id
                ? 'border-accent/50 bg-accent/10 text-accent'
                : 'border-border bg-surface text-text-secondary hover:text-text'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      <dl className="grid grid-cols-2 gap-3 text-small sm:grid-cols-4">
        <div className="rounded-md border border-border bg-surface px-3 py-2">
          <dt className="text-caption text-text-secondary">Asset ID</dt>
          <dd className="font-medium text-text">{asset.id}</dd>
        </div>
        <div className="rounded-md border border-border bg-surface px-3 py-2">
          <dt className="text-caption text-text-secondary">Model</dt>
          <dd className="font-medium text-text">
            {asset.modelUrl ?? 'procedural'}
          </dd>
        </div>
        <div className="rounded-md border border-border bg-surface px-3 py-2">
          <dt className="text-caption text-text-secondary">Scale</dt>
          <dd className="font-medium text-text tabular-nums">{asset.scale}</dd>
        </div>
        <div className="rounded-md border border-border bg-surface px-3 py-2">
          <dt className="text-caption text-text-secondary">License</dt>
          <dd className="font-medium text-text">
            {asset.license ?? 'N/A (placeholder)'}
          </dd>
        </div>
      </dl>
    </div>
  )
}

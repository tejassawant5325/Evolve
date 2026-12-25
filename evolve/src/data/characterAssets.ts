/**
 * Character appearance asset configuration.
 *
 * `modelUrl` points to a GLB/GLTF file inside `public/` (e.g.
 * `/characters/models/novice.glb`). While `null`, the procedural
 * placeholder is rendered instead.
 *
 * When a real asset is added, record its provenance here — see
 * docs/CHARACTER_ASSETS.md for the required metadata fields.
 */
export interface CharacterAssetConfig {
  id: string
  label: string
  modelUrl: string | null
  /** Position offset applied to the loaded model. */
  position: [number, number, number]
  /** Uniform scale applied to the loaded model. */
  scale: number
  /** Provenance — required once a real file is committed. */
  source?: string
  author?: string
  license?: string
  originalFormat?: string
  modifications?: string
  attribution?: string
}

export const CHARACTER_ASSETS: Record<string, CharacterAssetConfig> = {
  placeholder: {
    id: 'placeholder',
    label: 'Procedural Placeholder',
    modelUrl: null,
    position: [0, 0, 0],
    scale: 1,
  },
  // Future rank-based appearances, e.g.:
  // novice: {
  //   id: 'novice',
  //   label: 'Novice Adventurer',
  //   modelUrl: '/characters/models/novice.glb',
  //   position: [0, 0, 0],
  //   scale: 1,
  //   source: '...',
  //   author: '...',
  //   license: '...',
  // },
}

export const DEFAULT_CHARACTER_ASSET = CHARACTER_ASSETS.placeholder

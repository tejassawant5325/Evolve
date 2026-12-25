import { describe, expect, it } from 'vitest'
import {
  CHARACTER_ASSETS,
  DEFAULT_CHARACTER_ASSET,
} from './characterAssets'

describe('character asset configuration', () => {
  it('always provides a default asset', () => {
    expect(DEFAULT_CHARACTER_ASSET).toBeDefined()
    expect(CHARACTER_ASSETS[DEFAULT_CHARACTER_ASSET.id]).toBe(
      DEFAULT_CHARACTER_ASSET,
    )
  })

  it('model URLs are site-relative public paths or null', () => {
    for (const asset of Object.values(CHARACTER_ASSETS)) {
      if (asset.modelUrl !== null) {
        expect(asset.modelUrl.startsWith('/')).toBe(true)
        expect(/\.(glb|gltf)$/i.test(asset.modelUrl)).toBe(true)
      }
    }
  })

  it('scale is positive and finite', () => {
    for (const asset of Object.values(CHARACTER_ASSETS)) {
      expect(Number.isFinite(asset.scale)).toBe(true)
      expect(asset.scale).toBeGreaterThan(0)
    }
  })

  it('real assets carry provenance metadata', () => {
    for (const asset of Object.values(CHARACTER_ASSETS)) {
      if (asset.modelUrl) {
        expect(asset.source).toBeTruthy()
        expect(asset.author).toBeTruthy()
        expect(asset.license).toBeTruthy()
      }
    }
  })
})

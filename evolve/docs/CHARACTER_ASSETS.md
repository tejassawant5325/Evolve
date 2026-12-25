# EVOLVE — Character Asset Requirements

This document defines the requirements and provenance rules for future 3D
character assets used by the interactive character experience (Phase 6+).

## Target asset profile

- **Style**: stylized low-poly human fantasy RPG character
- **Format**: GLB (binary glTF) preferred; GLTF acceptable
- **Rig**: humanoid skeleton compatible with basic idle and celebration
  animations (e.g. Mixamo-compatible bone naming is recommended)
- **Proportions**: consistent human proportions (~1.7 units tall at scale 1)
- **Performance**: optimized geometry (< ~30k triangles target), textures
  ≤ 2048px, KTX2/basis compression preferred for web delivery
- **License**: commercial-use-friendly license (CC0, CC-BY, or purchased
  asset license). Record the exact license before committing the file.
- **Variations**: potential for interchangeable clothing or rank-based
  appearances (Novice → Legendary)

## Directory layout (public assets)

Vite serves `public/` at the site root. Character assets live under:

```
public/
  characters/
    models/       # .glb / .gltf files, referenced by characterAssets.ts
    textures/     # shared textures (kept alongside models if embedded is impractical)
    animations/   # .fbx / .glb animation clips, loaded when animation lands
```

`src/data/characterAssets.ts` maps appearance IDs (future: rank-based) to
`modelUrl`, `position`, `scale`, and provenance metadata. While `modelUrl`
is `null`, the procedural placeholder renders.

## Provenance requirements

Every committed asset must record in `characterAssets.ts` (and/or this
directory's manifest):

- **Source**: where the asset came from (author's site, marketplace, generated)
- **Author / Creator**
- **License**: exact license name + link; note any restrictions
- **Original file format**
- **Modifications**: what was changed after acquisition (retopo, re-rig,
  texture edits, scale normalization)
- **Attribution**: required credit text, if the license demands it

## Current status

No verified character asset is available yet. The procedural placeholder
(`src/three/PlaceholderCharacter.tsx`) is a temporary technical asset and
must not be treated as the final character design. Do not reference or
invent model paths that do not exist.

# EVOLVE

A personal development RPG web app — complete real-world quests to grow your
character's attributes and earn XP.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Zustand

## Progress

- **Phase 1** — Project foundation (Vite + React + TS + Tailwind v4 setup)
- **Phase 2** — Design system (color/typography/spacing tokens, Button, Card,
  Badge, ProgressBar, design-system preview page)
- **Phase 3** — Dashboard prototype (app shell with sidebar/mobile nav,
  character overview with viewer placeholder, attributes, today's quests,
  recent activity)
- **Phase 4, Task 1** — Quest Journal (routing, quest CRUD with archive/restore,
  create/edit modal form, search + filters, Zustand store with localStorage
  persistence)
- **Phase 5, Task 1** — Quest completion engine (completion records with quest
  snapshots, daily/weekly/Monday-start/milestone recurrence, undo via reversal,
  completion logging dialog for duration/quantity quests, activity feed from
  real records, Vitest suite for domain rules)
- **Phase 5, Task 2** — XP transaction ledger (append-only reward/reversal
  transactions derived from completion snapshots, atomic completion+reward,
  balance selectors, v0→v1 migration rebuilding XP from existing completions,
  XP history UI, mock level indicators hidden pending the leveling phase)
- **Phase 5, Task 3** — Progression engine (character/attribute level curves,
  rank thresholds, closed-form level calculation, ledger-derived selectors,
  progression diff utility, functional Character and Attributes pages)
- **Phase 5, Task 4** — Reward experience (transient reward events emitted on
  committed completions, priority-based celebrations rank > level-up >
  attribute > completion, queued non-overlapping modals, auto-dismissing
  toasts, neutral reversal feedback, Motion-powered animations, animated XP
  counters, reduced-motion support)
- **Phase 6, Task 1** — 3D foundation (three.js + React Three Fiber + drei,
  procedural placeholder humanoid, orbit controls, GLB loader architecture,
  asset configuration with provenance, WebGL/error fallbacks, dev-only
  /dev/character-studio preview)

## Commands

- `npm run dev` — dev server
- `npm run build` — typecheck + production build
- `npm run lint` — ESLint
- `npm test` — Vitest unit tests

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

import type { RankDef } from '../types'

export interface ProgressionConfig {
  /** XP required to advance from level 1 → 2. */
  baseXP: number
  /** Added to the requirement each level: req(L) = baseXP + inc·(L−1). */
  xpIncrement: number
}

/** Character leveling curve — provisional, tune here. */
export const CHARACTER_PROGRESSION: ProgressionConfig = {
  baseXP: 100,
  xpIncrement: 50,
}

/** Attribute leveling curve — provisional, tune here. */
export const ATTRIBUTE_PROGRESSION: ProgressionConfig = {
  baseXP: 75,
  xpIncrement: 25,
}

/** Rank thresholds derived from character level. Ordered by minLevel. */
export const RANKS: RankDef[] = [
  {
    id: 'novice',
    name: 'Novice',
    minLevel: 1,
    description: 'A beginner setting out on the path of growth.',
  },
  {
    id: 'adventurer',
    name: 'Adventurer',
    minLevel: 6,
    description: 'Quest-tested and steadily forging their legend.',
  },
  {
    id: 'warrior',
    name: 'Warrior',
    minLevel: 11,
    description: 'Disciplined, resilient, and feared by complacency.',
  },
  {
    id: 'elite',
    name: 'Elite',
    minLevel: 21,
    description: 'A paragon of self-mastery among their peers.',
  },
  {
    id: 'legendary',
    name: 'Legendary',
    minLevel: 36,
    description: 'A living myth — the journey itself is the legend.',
  },
]

import type { Difficulty } from '../types'

/**
 * Provisional XP rewards per difficulty.
 * Single source of truth — update here when the economy is tuned.
 */
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 10,
  normal: 25,
  challenging: 50,
  epic: 100,
}

export const xpForDifficulty = (difficulty: Difficulty): number =>
  XP_BY_DIFFICULTY[difficulty]

export const DIFFICULTIES: Difficulty[] = [
  'easy',
  'normal',
  'challenging',
  'epic',
]

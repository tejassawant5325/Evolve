import type {
  AttributeId,
  ProgressionDiff,
  ProgressionResult,
  ProgressionState,
  RankDef,
  XPTransaction,
} from '../types'
import {
  ATTRIBUTE_PROGRESSION,
  CHARACTER_PROGRESSION,
  RANKS,
} from '../data/progressionConfig'
import type { ProgressionConfig } from '../data/progressionConfig'
import { attributes } from '../data/attributes'
import { attributeXP, characterXP } from './xp'

/** XP required to advance FROM `level` to the next. level >= 1. */
export function xpRequiredForLevel(
  config: ProgressionConfig,
  level: number,
): number {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError(`Level must be a positive integer, got ${level}`)
  }
  return config.baseXP + config.xpIncrement * (level - 1)
}

/**
 * Total XP required to REACH `level` (level 1 costs 0).
 * Closed-form arithmetic series — O(1) for any level.
 */
export function cumulativeXPForLevel(
  config: ProgressionConfig,
  level: number,
): number {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError(`Level must be a positive integer, got ${level}`)
  }
  const n = level - 1
  return n * config.baseXP + (config.xpIncrement * n * (n - 1)) / 2
}

/**
 * Estimate the level for a total XP via the quadratic inverse of the
 * cumulative formula, then correct with bounded loops. Fast even for
 * very large XP balances.
 */
function estimateLevel(totalXP: number, config: ProgressionConfig): number {
  const { baseXP: b, xpIncrement: i } = config
  // cum(n+1) = i/2·n² + (b − i/2)·n  where n = level−1
  const c = b - i / 2
  const discriminant = c * c + 2 * i * totalXP
  const n = (-c + Math.sqrt(discriminant)) / i
  return Math.max(1, Math.floor(n) + 1)
}

/**
 * Pure, deterministic progression calculation. The XP ledger is never
 * mutated. Throws RangeError on negative, non-finite or non-numeric XP.
 */
export function calculateProgression(
  totalXP: number,
  config: ProgressionConfig,
): ProgressionResult {
  if (typeof totalXP !== 'number' || !Number.isFinite(totalXP) || totalXP < 0) {
    throw new RangeError(`XP must be a non-negative finite number, got ${totalXP}`)
  }

  let level = estimateLevel(totalXP, config)
  while (cumulativeXPForLevel(config, level + 1) <= totalXP) level++
  while (level > 1 && cumulativeXPForLevel(config, level) > totalXP) level--

  const levelFloorXP = cumulativeXPForLevel(config, level)
  const currentLevelXP = totalXP - levelFloorXP
  const requiredXPForNextLevel = xpRequiredForLevel(config, level)

  return {
    level,
    totalXP,
    currentLevelXP,
    requiredXPForNextLevel,
    remainingXP: requiredXPForNextLevel - currentLevelXP,
    progressPercentage: Math.min(
      100,
      Math.max(0, (currentLevelXP / requiredXPForNextLevel) * 100),
    ),
    nextLevel: level + 1,
  }
}

/** Rank for a character level — highest threshold at or below it. */
export function rankForLevel(level: number): RankDef {
  let rank = RANKS[0]
  for (const r of RANKS) {
    if (level >= r.minLevel) rank = r
  }
  return rank
}

/** Next rank above `level`, or null at the top rank. */
export function nextRankForLevel(level: number): RankDef | null {
  return RANKS.find((r) => r.minLevel > level) ?? null
}

/* ---------- Ledger-derived selectors ---------- */

export function characterProgression(
  transactions: XPTransaction[],
): ProgressionResult {
  return calculateProgression(characterXP(transactions), CHARACTER_PROGRESSION)
}

export function attributeProgression(
  transactions: XPTransaction[],
  attribute: AttributeId,
): ProgressionResult {
  return calculateProgression(
    attributeXP(transactions, attribute),
    ATTRIBUTE_PROGRESSION,
  )
}

/** Full derived progression snapshot for change detection. */
export function progressionStateFromTransactions(
  transactions: XPTransaction[],
): ProgressionState {
  const charLevel = characterProgression(transactions).level
  const attributeLevels = {} as Record<AttributeId, number>
  for (const attr of attributes) {
    attributeLevels[attr.id] = attributeProgression(transactions, attr.id).level
  }
  return {
    characterLevel: charLevel,
    characterRank: rankForLevel(charLevel).name,
    attributeLevels,
  }
}

/**
 * Compare two progression snapshots. Positive deltas = level ups,
 * negative = level downs (e.g. after an XP reversal).
 */
export function diffProgression(
  prev: ProgressionState,
  next: ProgressionState,
): ProgressionDiff {
  const attributeLevelDeltas: ProgressionDiff['attributeLevelDeltas'] = {}
  for (const attr of attributes) {
    const delta = next.attributeLevels[attr.id] - prev.attributeLevels[attr.id]
    if (delta !== 0) attributeLevelDeltas[attr.id] = delta
  }
  return {
    characterLevelDelta: next.characterLevel - prev.characterLevel,
    rankChanged: prev.characterRank !== next.characterRank,
    previousRank: prev.characterRank,
    newRank: next.characterRank,
    attributeLevelDeltas,
  }
}

import { describe, expect, it } from 'vitest'
import type { XPTransaction } from '../types'
import {
  ATTRIBUTE_PROGRESSION,
  CHARACTER_PROGRESSION,
} from '../data/progressionConfig'
import {
  attributeProgression,
  calculateProgression,
  characterProgression,
  cumulativeXPForLevel,
  diffProgression,
  nextRankForLevel,
  progressionStateFromTransactions,
  rankForLevel,
  xpRequiredForLevel,
} from './progression'

const cfg = CHARACTER_PROGRESSION

describe('xpRequiredForLevel / cumulativeXPForLevel', () => {
  it('computes per-level requirements', () => {
    expect(xpRequiredForLevel(cfg, 1)).toBe(100)
    expect(xpRequiredForLevel(cfg, 2)).toBe(150)
    expect(xpRequiredForLevel(cfg, 6)).toBe(350)
  })

  it('computes cumulative XP to reach a level', () => {
    expect(cumulativeXPForLevel(cfg, 1)).toBe(0)
    expect(cumulativeXPForLevel(cfg, 2)).toBe(100)
    expect(cumulativeXPForLevel(cfg, 3)).toBe(250)
    expect(cumulativeXPForLevel(cfg, 5)).toBe(700)
    expect(cumulativeXPForLevel(cfg, 6)).toBe(1000)
  })

  it('rejects invalid levels', () => {
    expect(() => xpRequiredForLevel(cfg, 0)).toThrow(RangeError)
    expect(() => cumulativeXPForLevel(cfg, -1)).toThrow(RangeError)
    expect(() => cumulativeXPForLevel(cfg, 1.5)).toThrow(RangeError)
  })
})

describe('calculateProgression — character curve', () => {
  it.each([
    [0, 1, 0, 100],
    [99, 1, 99, 100],
    [100, 2, 0, 150],
    [125, 2, 25, 150],
    [250, 3, 0, 200],
    [700, 5, 0, 300],
    [1000, 6, 0, 350],
  ])('%i XP → level %i, %i/%i XP', (xp, level, current, required) => {
    const p = calculateProgression(xp, cfg)
    expect(p.level).toBe(level)
    expect(p.currentLevelXP).toBe(current)
    expect(p.requiredXPForNextLevel).toBe(required)
    expect(p.nextLevel).toBe(level + 1)
    expect(p.remainingXP).toBe(required - current)
  })

  it('carries excess XP into the next level', () => {
    // 260 XP: level 3 floor is 250 → 10 XP into level 3 (req 200)
    const p = calculateProgression(260, cfg)
    expect(p.level).toBe(3)
    expect(p.currentLevelXP).toBe(10)
    expect(p.progressPercentage).toBeCloseTo(5)
  })

  it('handles a single reward advancing multiple levels', () => {
    // Fresh character + one 1000 XP reward → straight to level 6
    const p = calculateProgression(1000, cfg)
    expect(p.level).toBe(6)
    expect(p.currentLevelXP).toBe(0)
  })

  it('keeps progressPercentage within 0–100', () => {
    for (const xp of [0, 1, 99, 100, 101, 12345, 999999]) {
      const p = calculateProgression(xp, cfg)
      expect(p.progressPercentage).toBeGreaterThanOrEqual(0)
      expect(p.progressPercentage).toBeLessThanOrEqual(100)
    }
  })

  it('handles large XP balances efficiently and correctly', () => {
    const xp = 1_000_000_000
    const p = calculateProgression(xp, cfg)
    // Verify level is exactly right via cumulative bounds
    expect(cumulativeXPForLevel(cfg, p.level)).toBeLessThanOrEqual(xp)
    expect(cumulativeXPForLevel(cfg, p.level + 1)).toBeGreaterThan(xp)
    expect(p.currentLevelXP).toBe(xp - cumulativeXPForLevel(cfg, p.level))
  })

  it('rejects invalid XP inputs explicitly', () => {
    expect(() => calculateProgression(-1, cfg)).toThrow(RangeError)
    expect(() => calculateProgression(NaN, cfg)).toThrow(RangeError)
    expect(() => calculateProgression(Infinity, cfg)).toThrow(RangeError)
  })
})

describe('calculateProgression — attribute curve', () => {
  const acfg = ATTRIBUTE_PROGRESSION

  it.each([
    [0, 1],
    [74, 1],
    [75, 2],
    [175, 3],
  ])('%i XP → level %i', (xp, level) => {
    expect(calculateProgression(xp, acfg).level).toBe(level)
  })

  it('uses the attribute requirement curve', () => {
    // Level 2 requires 100 XP (75 base + 25 increment)
    const p = calculateProgression(100, acfg)
    expect(p.level).toBe(2)
    expect(p.currentLevelXP).toBe(25)
    expect(p.requiredXPForNextLevel).toBe(100)
  })
})

describe('ranks', () => {
  it.each([
    [1, 'Novice'],
    [5, 'Novice'],
    [6, 'Adventurer'],
    [10, 'Adventurer'],
    [11, 'Warrior'],
    [20, 'Warrior'],
    [21, 'Elite'],
    [35, 'Elite'],
    [36, 'Legendary'],
    [100, 'Legendary'],
  ])('level %i → %s', (level, name) => {
    expect(rankForLevel(level).name).toBe(name)
  })

  it('finds the next rank and returns null at the top', () => {
    expect(nextRankForLevel(5)?.name).toBe('Adventurer')
    expect(nextRankForLevel(35)?.name).toBe('Legendary')
    expect(nextRankForLevel(36)).toBeNull()
  })

  it('1000 XP → level 6 → Adventurer rank', () => {
    const p = characterProgressionFromXP(1000)
    expect(p.level).toBe(6)
    expect(rankForLevel(p.level).name).toBe('Adventurer')
  })
})

/* ---------- ledger-derived selectors ---------- */

const rewardTx = (characterDelta: number, attribute: XPTransaction['primaryAttribute'] = 'strength'): XPTransaction => ({
  id: crypto.randomUUID(),
  completionId: crypto.randomUUID(),
  questId: 'q',
  questTitleSnapshot: 'Q',
  transactionType: 'reward',
  characterXPDelta: characterDelta,
  primaryAttribute: attribute,
  attributeXPDelta: characterDelta,
  createdAt: new Date().toISOString(),
})

const reversalTx = (reward: XPTransaction): XPTransaction => ({
  ...reward,
  id: crypto.randomUUID(),
  transactionType: 'reversal',
  characterXPDelta: -reward.characterXPDelta,
  attributeXPDelta: -reward.attributeXPDelta,
  reversesTransactionId: reward.id,
})

function characterProgressionFromXP(xp: number) {
  // Build a ledger that nets to `xp` using normal-difficulty rewards
  const txs: XPTransaction[] = []
  let remaining = xp
  while (remaining > 0) {
    const delta = Math.min(remaining, 100)
    txs.push(rewardTx(delta))
    remaining -= delta
  }
  return characterProgression(txs)
}

describe('ledger-derived progression', () => {
  it('derives character level from net ledger XP', () => {
    const txs = [rewardTx(1000)]
    expect(characterProgression(txs).level).toBe(6)
    expect(rankForLevel(characterProgression(txs).level).name).toBe('Adventurer')
  })

  it('recalculates downward after an XP reversal across a level boundary', () => {
    const reward = rewardTx(1000) // → level 6
    const txs = [reward, reversalTx(reward)] // net 0 → level 1
    const p = characterProgression(txs)
    expect(p.level).toBe(1)
    expect(p.totalXP).toBe(0)
  })

  it('partial reversal drops level correctly', () => {
    // 1000 XP → L6; reverse a 600 XP reward-equivalent… simulate two rewards
    const r1 = rewardTx(600)
    const r2 = rewardTx(400)
    const rev = reversalTx(r2) // net 600 → cum(5)=700? no: 600 → level 4 (cum4=450, cum5=700)
    const p = characterProgression([r1, r2, rev])
    expect(p.totalXP).toBe(600)
    expect(p.level).toBe(4)
  })

  it('tracks attributes independently', () => {
    const txs = [
      rewardTx(200, 'strength'), // str: 200 → L3 (cum3=175)
      rewardTx(80, 'focus'), // focus: 80 → L2 (75)
    ]
    expect(attributeProgression(txs, 'strength').level).toBe(3)
    expect(attributeProgression(txs, 'focus').level).toBe(2)
    expect(attributeProgression(txs, 'intelligence').level).toBe(1)
    // Character sees the sum: 280 → L3
    expect(characterProgression(txs).level).toBe(3)
  })

  it('is deterministic — same ledger always yields same progression', () => {
    const txs = [rewardTx(500, 'discipline'), rewardTx(120, 'vitality')]
    const a = progressionStateFromTransactions(txs)
    const b = progressionStateFromTransactions(txs)
    expect(a).toEqual(b)
  })
})

describe('diffProgression', () => {
  it('detects character level-ups and rank changes', () => {
    const before = progressionStateFromTransactions([rewardTx(900)]) // L5 Novice
    const after = progressionStateFromTransactions([rewardTx(900), rewardTx(200)]) // 1100 → L6 Adventurer
    const diff = diffProgression(before, after)
    expect(diff.characterLevelDelta).toBe(1)
    expect(diff.rankChanged).toBe(true)
    expect(diff.previousRank).toBe('Novice')
    expect(diff.newRank).toBe('Adventurer')
  })

  it('detects attribute level-ups independently', () => {
    const before = progressionStateFromTransactions([])
    const after = progressionStateFromTransactions([rewardTx(80, 'focus')])
    const diff = diffProgression(before, after)
    expect(diff.attributeLevelDeltas.focus).toBe(1)
    expect(diff.attributeLevelDeltas.strength).toBeUndefined()
  })

  it('detects level decreases after reversal', () => {
    const reward = rewardTx(1000)
    const before = progressionStateFromTransactions([reward]) // L6
    const after = progressionStateFromTransactions([reward, reversalTx(reward)]) // L1
    const diff = diffProgression(before, after)
    expect(diff.characterLevelDelta).toBe(-5)
    expect(diff.rankChanged).toBe(true)
    expect(diff.newRank).toBe('Novice')
  })

  it('returns empty diff for identical states', () => {
    const s = progressionStateFromTransactions([rewardTx(100)])
    const diff = diffProgression(s, s)
    expect(diff.characterLevelDelta).toBe(0)
    expect(diff.rankChanged).toBe(false)
    expect(Object.keys(diff.attributeLevelDeltas)).toHaveLength(0)
  })
})

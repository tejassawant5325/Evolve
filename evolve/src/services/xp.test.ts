import { describe, expect, it } from 'vitest'
import type {
  AttributeId,
  QuestCompletion,
  XPTransaction,
} from '../types'
import {
  attributeXP,
  buildReversalTransaction,
  buildRewardTransaction,
  characterXP,
  grossEarnedXP,
  recentTransactions,
  rewardForCompletion,
  totalReversedXP,
  xpEarnedThisWeek,
  xpEarnedToday,
  xpRewardForCompletion,
} from './xp'

const makeCompletion = (
  overrides: Partial<QuestCompletion> = {},
): QuestCompletion => ({
  id: 'c1',
  questId: 'q1',
  questTitleSnapshot: 'Test quest',
  primaryAttributeSnapshot: 'strength',
  difficultySnapshot: 'normal',
  completionMethodSnapshot: 'simple',
  periodKey: '2026-12-25',
  completedAt: '2026-12-25T12:00:00.000Z',
  status: 'completed',
  ...overrides,
})

const NOW = new Date(2026, 11, 25, 12, 0, 0)

describe('xpRewardForCompletion', () => {
  it.each([
    ['easy', 10],
    ['normal', 25],
    ['challenging', 50],
    ['epic', 100],
  ] as const)('awards %i difficulty = %i XP', (difficulty, expected) => {
    expect(xpRewardForCompletion(makeCompletion({ difficultySnapshot: difficulty }))).toBe(expected)
  })
})

describe('buildRewardTransaction', () => {
  it('creates a positive reward linked to the completion', () => {
    const tx = buildRewardTransaction(makeCompletion(), [], NOW)!
    expect(tx.transactionType).toBe('reward')
    expect(tx.characterXPDelta).toBe(25)
    expect(tx.attributeXPDelta).toBe(25)
    expect(tx.primaryAttribute).toBe('strength')
    expect(tx.completionId).toBe('c1')
    expect(tx.reversesTransactionId).toBeUndefined()
  })

  it('prevents a second reward for the same completion', () => {
    const first = buildRewardTransaction(makeCompletion(), [], NOW)!
    expect(buildRewardTransaction(makeCompletion(), [first], NOW)).toBeNull()
  })

  it('uses the difficulty snapshot, not live quest data', () => {
    const tx = buildRewardTransaction(
      makeCompletion({ difficultySnapshot: 'epic' }),
      [],
      NOW,
    )!
    expect(tx.characterXPDelta).toBe(100)
  })
})

describe('buildReversalTransaction', () => {
  it('mirrors the reward with negative deltas', () => {
    const reward = buildRewardTransaction(makeCompletion(), [], NOW)!
    const reversal = buildReversalTransaction(reward, [reward], NOW)!
    expect(reversal.transactionType).toBe('reversal')
    expect(reversal.characterXPDelta).toBe(-25)
    expect(reversal.attributeXPDelta).toBe(-25)
    expect(reversal.reversesTransactionId).toBe(reward.id)
    expect(reversal.completionId).toBe(reward.completionId)
  })

  it('prevents reversing the same reward twice', () => {
    const reward = buildRewardTransaction(makeCompletion(), [], NOW)!
    const reversal = buildReversalTransaction(reward, [reward], NOW)!
    expect(buildReversalTransaction(reward, [reward, reversal], NOW)).toBeNull()
  })
})

describe('balance selectors', () => {
  const tx = (over: Partial<XPTransaction>): XPTransaction => ({
    id: crypto.randomUUID(),
    completionId: 'cx',
    questId: 'qx',
    questTitleSnapshot: 'Q',
    transactionType: 'reward',
    characterXPDelta: 25,
    primaryAttribute: 'strength',
    attributeXPDelta: 25,
    createdAt: '2026-12-25T10:00:00.000Z',
    ...over,
  })

  it('computes net character XP', () => {
    const txs = [tx({}), tx({ characterXPDelta: 10, attributeXPDelta: 10 }), tx({ characterXPDelta: -25, attributeXPDelta: -25, transactionType: 'reversal' })]
    expect(characterXP(txs)).toBe(10)
  })

  it('computes per-attribute XP independently', () => {
    const txs = [
      tx({ primaryAttribute: 'strength' as AttributeId, attributeXPDelta: 25, characterXPDelta: 25 }),
      tx({ primaryAttribute: 'focus' as AttributeId, attributeXPDelta: 50, characterXPDelta: 50 }),
      tx({ primaryAttribute: 'strength' as AttributeId, attributeXPDelta: -25, characterXPDelta: -25, transactionType: 'reversal' }),
    ]
    expect(attributeXP(txs, 'strength')).toBe(0)
    expect(attributeXP(txs, 'focus')).toBe(50)
    expect(attributeXP(txs, 'intelligence')).toBe(0)
  })

  it('distinguishes gross earned from reversed XP', () => {
    const txs = [
      tx({ characterXPDelta: 25, attributeXPDelta: 25 }),
      tx({ characterXPDelta: 50, attributeXPDelta: 50 }),
      tx({ characterXPDelta: -25, attributeXPDelta: -25, transactionType: 'reversal' }),
    ]
    expect(grossEarnedXP(txs)).toBe(75)
    expect(totalReversedXP(txs)).toBe(25)
    expect(characterXP(txs)).toBe(50)
  })

  it('computes XP earned today and this week from createdAt', () => {
    const today = '2026-12-25T09:00:00'
    const yesterday = '2026-12-24T09:00:00'
    const txs = [
      tx({ createdAt: today, characterXPDelta: 25, attributeXPDelta: 25 }),
      tx({ createdAt: today, characterXPDelta: -25, attributeXPDelta: -25, transactionType: 'reversal' }),
      tx({ createdAt: yesterday, characterXPDelta: 50, attributeXPDelta: 50 }),
    ]
    // Dec 25 2026 is Friday → same Monday-start week as Dec 21
    expect(xpEarnedToday(txs, NOW)).toBe(0)
    expect(xpEarnedThisWeek(txs, NOW)).toBe(50)
  })

  it('sorts recent transactions newest first', () => {
    const txs = [
      tx({ id: 'old', createdAt: '2026-12-20T10:00:00.000Z' }),
      tx({ id: 'new', createdAt: '2026-12-25T10:00:00.000Z' }),
    ]
    expect(recentTransactions(txs).map((t) => t.id)).toEqual(['new', 'old'])
    expect(recentTransactions(txs, 1)).toHaveLength(1)
    expect(rewardForCompletion('cx', txs)).toBeDefined()
    expect(rewardForCompletion('missing', txs)).toBeUndefined()
  })
})

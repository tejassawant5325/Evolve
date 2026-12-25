import type {
  AttributeId,
  QuestCompletion,
  XPTransaction,
} from '../types'
import { xpForDifficulty } from '../data/xpRewards'
import { localDateKey, weekKeyFor } from './periods'

/** XP awarded for a completion, derived from its difficulty snapshot. */
export function xpRewardForCompletion(completion: QuestCompletion): number {
  return xpForDifficulty(completion.difficultySnapshot)
}

/**
 * Build the reward transaction for a completion, or null if a reward
 * already exists for that completion (one reward per completion).
 */
export function buildRewardTransaction(
  completion: QuestCompletion,
  transactions: XPTransaction[],
  now: Date = new Date(),
): XPTransaction | null {
  const alreadyRewarded = transactions.some(
    (t) => t.completionId === completion.id && t.transactionType === 'reward',
  )
  if (alreadyRewarded) return null

  const xp = xpRewardForCompletion(completion)
  return {
    id: crypto.randomUUID(),
    completionId: completion.id,
    questId: completion.questId,
    questTitleSnapshot: completion.questTitleSnapshot,
    transactionType: 'reward',
    characterXPDelta: xp,
    primaryAttribute: completion.primaryAttributeSnapshot,
    attributeXPDelta: xp,
    createdAt: now.toISOString(),
  }
}

/** The reward transaction belonging to a completion, if any. */
export function rewardForCompletion(
  completionId: string,
  transactions: XPTransaction[],
): XPTransaction | undefined {
  return transactions.find(
    (t) => t.completionId === completionId && t.transactionType === 'reward',
  )
}

/**
 * Build a reversal transaction mirroring a reward's deltas, or null if
 * that reward was already reversed. Never recalculates XP — it copies
 * the original signed values.
 */
export function buildReversalTransaction(
  reward: XPTransaction,
  transactions: XPTransaction[],
  now: Date = new Date(),
): XPTransaction | null {
  const alreadyReversed = transactions.some(
    (t) => t.reversesTransactionId === reward.id,
  )
  if (alreadyReversed) return null

  return {
    id: crypto.randomUUID(),
    completionId: reward.completionId,
    questId: reward.questId,
    questTitleSnapshot: reward.questTitleSnapshot,
    transactionType: 'reversal',
    characterXPDelta: -reward.characterXPDelta,
    primaryAttribute: reward.primaryAttribute,
    attributeXPDelta: -reward.attributeXPDelta,
    reversesTransactionId: reward.id,
    createdAt: now.toISOString(),
  }
}

/* ---------- Balance selectors (all derived from the ledger) ---------- */

/** Net character XP = rewards minus reversals. */
export function characterXP(transactions: XPTransaction[]): number {
  return transactions.reduce((sum, t) => sum + t.characterXPDelta, 0)
}

/** Net XP for a single attribute. */
export function attributeXP(
  transactions: XPTransaction[],
  attribute: AttributeId,
): number {
  return transactions
    .filter((t) => t.primaryAttribute === attribute)
    .reduce((sum, t) => sum + t.attributeXPDelta, 0)
}

/** Gross XP ever awarded (rewards only, ignores reversals). */
export function grossEarnedXP(transactions: XPTransaction[]): number {
  return transactions
    .filter((t) => t.characterXPDelta > 0)
    .reduce((sum, t) => sum + t.characterXPDelta, 0)
}

/** Total XP removed by reversals (positive magnitude). */
export function totalReversedXP(transactions: XPTransaction[]): number {
  return transactions
    .filter((t) => t.characterXPDelta < 0)
    .reduce((sum, t) => sum - t.characterXPDelta, 0)
}

/** Net XP from transactions created on the same local day as `now`. */
export function xpEarnedToday(
  transactions: XPTransaction[],
  now: Date = new Date(),
): number {
  const today = localDateKey(now)
  return transactions
    .filter((t) => localDateKey(new Date(t.createdAt)) === today)
    .reduce((sum, t) => sum + t.characterXPDelta, 0)
}

/** Net XP from transactions created in the same Monday-start week as `now`. */
export function xpEarnedThisWeek(
  transactions: XPTransaction[],
  now: Date = new Date(),
): number {
  const week = weekKeyFor(now)
  return transactions
    .filter((t) => weekKeyFor(new Date(t.createdAt)) === week)
    .reduce((sum, t) => sum + t.characterXPDelta, 0)
}

/** Transactions sorted most-recent-first, optionally limited. */
export function recentTransactions(
  transactions: XPTransaction[],
  limit?: number,
): XPTransaction[] {
  const sorted = [...transactions].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
  return limit === undefined ? sorted : sorted.slice(0, limit)
}

import type {
  AttributeId,
  ProgressionState,
  QuestCompletion,
  RewardEvent,
  XPTransaction,
} from '../types'
import { attributeById } from '../data/attributes'

export type CelebrationKind = 'rank' | 'levelup' | 'attribute' | 'completion'

/** What the UI should present for a reward event, by priority. */
export interface RewardPresentation {
  kind: CelebrationKind
  /** Character levels gained in this reward (0 if none). */
  characterLevelsGained: number
  /** Attribute levels gained (0 if none). */
  attributeLevelsGained: number
  rankAdvanced: boolean
}

/**
 * Build a transient reward event from a committed completion and its
 * reward transaction, using before/after progression snapshots.
 * Pure — never touches the ledger.
 */
export function buildRewardEvent(input: {
  completion: QuestCompletion
  transaction: XPTransaction
  before: ProgressionState
  after: ProgressionState
}): RewardEvent {
  const { completion, transaction, before, after } = input
  const attribute = completion.primaryAttributeSnapshot
  return {
    id: crypto.randomUUID(),
    xpTransactionId: transaction.id,
    completionId: completion.id,
    questTitle: completion.questTitleSnapshot,
    characterXP: transaction.characterXPDelta,
    primaryAttribute: attribute,
    attributeXP: transaction.attributeXPDelta,
    previousCharacterLevel: before.characterLevel,
    newCharacterLevel: after.characterLevel,
    previousAttributeLevel: before.attributeLevels[attribute],
    newAttributeLevel: after.attributeLevels[attribute],
    previousRank: before.characterRank,
    newRank: after.characterRank,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Celebration priority: rank > character level-up > attribute
 * level-up > normal completion. Exactly one kind is returned; lower
 * priority gains are reported via the *LevelsGained fields so the UI
 * can consolidate them.
 */
export function getRewardPresentation(event: RewardEvent): RewardPresentation {
  const characterLevelsGained = Math.max(
    0,
    event.newCharacterLevel - event.previousCharacterLevel,
  )
  const attributeLevelsGained = Math.max(
    0,
    event.newAttributeLevel - event.previousAttributeLevel,
  )
  const rankAdvanced = event.newRank !== event.previousRank

  const kind: CelebrationKind = rankAdvanced
    ? 'rank'
    : characterLevelsGained > 0
      ? 'levelup'
      : attributeLevelsGained > 0
        ? 'attribute'
        : 'completion'

  return { kind, characterLevelsGained, attributeLevelsGained, rankAdvanced }
}

export function attributeName(id: AttributeId): string {
  return attributeById(id)?.name ?? id
}

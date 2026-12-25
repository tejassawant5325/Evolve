import type { QuestCompletion, QuestDefinition } from '../types'
import { periodKeyFor } from './periods'

export interface CompletionCheck {
  ok: boolean
  reason?: string
}

const MINUTES_PER_HOUR = 60

/** Normalize a duration value to minutes. */
export function durationToMinutes(value: number, unit?: string): number {
  return unit === 'hours' ? value * MINUTES_PER_HOUR : value
}

/** Quest target expressed in its base unit: minutes (duration) or raw quantity. */
export function targetInBaseUnit(quest: QuestDefinition): number | undefined {
  if (quest.targetValue === undefined) return undefined
  if (quest.completionMethod === 'duration') {
    return durationToMinutes(quest.targetValue, quest.targetUnit)
  }
  return quest.targetValue
}

/**
 * Normalize a user-entered actual value to the same base unit used by
 * targetInBaseUnit, so comparisons are apples-to-apples.
 */
export function actualInBaseUnit(
  quest: QuestDefinition,
  value: number,
  unit?: string,
): number {
  if (quest.completionMethod === 'duration') {
    return durationToMinutes(value, unit ?? quest.targetUnit)
  }
  return value
}

export function completionForPeriod(
  questId: string,
  periodKey: string,
  completions: QuestCompletion[],
): QuestCompletion | undefined {
  return completions.find(
    (c) =>
      c.questId === questId &&
      c.periodKey === periodKey &&
      c.status === 'completed',
  )
}

/** All rules that must hold before a completion record may be created. */
export function canCompleteQuest(
  quest: QuestDefinition | undefined,
  completions: QuestCompletion[],
  actualValue?: number,
  now: Date = new Date(),
): CompletionCheck {
  if (!quest) return { ok: false, reason: 'Quest not found' }
  if (quest.status !== 'active') {
    return { ok: false, reason: 'Quest is archived' }
  }

  const periodKey = periodKeyFor(quest.questType, now)
  if (completionForPeriod(quest.id, periodKey, completions)) {
    return { ok: false, reason: 'Already completed for this period' }
  }

  if (quest.completionMethod !== 'simple') {
    const target = targetInBaseUnit(quest)
    if (
      actualValue === undefined ||
      target === undefined ||
      actualValue < target
    ) {
      return { ok: false, reason: 'Target not reached' }
    }
  }

  return { ok: true }
}

/**
 * Build a completion record with quest snapshots, or null when the
 * completion rules fail. `actualValue` must already be normalized to
 * the base unit (see actualInBaseUnit).
 */
export function buildCompletion(
  quest: QuestDefinition,
  completions: QuestCompletion[],
  actualValue: number | undefined,
  now: Date = new Date(),
): QuestCompletion | null {
  if (!canCompleteQuest(quest, completions, actualValue, now).ok) return null

  return {
    id: crypto.randomUUID(),
    questId: quest.id,
    questTitleSnapshot: quest.title,
    primaryAttributeSnapshot: quest.primaryAttribute,
    difficultySnapshot: quest.difficulty,
    completionMethodSnapshot: quest.completionMethod,
    periodKey: periodKeyFor(quest.questType, now),
    targetValueSnapshot: quest.targetValue,
    targetUnitSnapshot: quest.targetUnit,
    actualValue,
    completedAt: now.toISOString(),
    status: 'completed',
  }
}

/** Whether the quest has a valid (non-reversed) completion in the current period. */
export function hasCompletionForPeriod(
  quest: QuestDefinition,
  completions: QuestCompletion[],
  now: Date = new Date(),
): boolean {
  return !!completionForPeriod(
    quest.id,
    periodKeyFor(quest.questType, now),
    completions,
  )
}

/** The active completion record for the quest's current period, if any. */
export function latestCompletionForPeriod(
  quest: QuestDefinition,
  completions: QuestCompletion[],
  now: Date = new Date(),
): QuestCompletion | undefined {
  return completionForPeriod(
    quest.id,
    periodKeyFor(quest.questType, now),
    completions,
  )
}

/** Valid (non-reversed) completions, most recent first. */
export function recentCompletions(
  completions: QuestCompletion[],
  limit?: number,
): QuestCompletion[] {
  const valid = completions
    .filter((c) => c.status === 'completed')
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  return limit === undefined ? valid : valid.slice(0, limit)
}

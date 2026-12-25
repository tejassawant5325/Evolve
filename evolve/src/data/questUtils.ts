import type {
  AttributeId,
  CompletionMethod,
  QuestDefinition,
  QuestStatus,
  QuestType,
} from '../types'
import { attributeById } from './attributes'
import { xpForDifficulty } from './xpRewards'

export const QUEST_TYPE_LABELS: Record<QuestType, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  milestone: 'Milestone',
}

export const COMPLETION_METHOD_LABELS: Record<CompletionMethod, string> = {
  simple: 'Simple',
  duration: 'Duration',
  quantity: 'Quantity',
}

export const DIFFICULTY_LABELS: Record<QuestDefinition['difficulty'], string> = {
  easy: 'Easy',
  normal: 'Normal',
  challenging: 'Challenging',
  epic: 'Epic',
}

export const QUEST_STATUS_LABELS: Record<QuestStatus, string> = {
  active: 'Active',
  archived: 'Archived',
}

export const attributeLabel = (id: AttributeId): string =>
  attributeById(id)?.name ?? id

/** Human-readable completion target, e.g. "30 minutes", "10 pages", "One-time". */
export function formatQuestTarget(quest: QuestDefinition): string {
  if (quest.completionMethod === 'simple' || !quest.targetValue) {
    return 'No target'
  }
  const value = quest.targetValue
  const unit = quest.targetUnit ?? ''
  if (quest.completionMethod === 'duration') {
    if (unit === 'hours') {
      return value === 1 ? '1 hour' : `${value} hours`
    }
    return value === 1 ? '1 minute' : `${value} minutes`
  }
  return unit ? `${value} ${unit}` : `${value}`
}

export function questXpReward(quest: QuestDefinition): number {
  return xpForDifficulty(quest.difficulty)
}

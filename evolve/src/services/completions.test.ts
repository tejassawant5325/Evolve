import { describe, expect, it } from 'vitest'
import type { QuestCompletion, QuestDefinition } from '../types'
import {
  actualInBaseUnit,
  buildCompletion,
  canCompleteQuest,
  completionForPeriod,
  hasCompletionForPeriod,
  latestCompletionForPeriod,
  recentCompletions,
  targetInBaseUnit,
} from './completions'

const makeQuest = (overrides: Partial<QuestDefinition> = {}): QuestDefinition => ({
  id: 'q1',
  title: 'Test quest',
  primaryAttribute: 'strength',
  questType: 'daily',
  completionMethod: 'simple',
  difficulty: 'normal',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

const NOW = new Date(2026, 11, 25, 12, 0, 0) // Fri Dec 25 2026, local noon

describe('canCompleteQuest / buildCompletion', () => {
  it('creates a completion for a simple quest with snapshots', () => {
    const quest = makeQuest()
    const record = buildCompletion(quest, [], undefined, NOW)

    expect(record).not.toBeNull()
    expect(record!.questId).toBe('q1')
    expect(record!.questTitleSnapshot).toBe('Test quest')
    expect(record!.primaryAttributeSnapshot).toBe('strength')
    expect(record!.difficultySnapshot).toBe('normal')
    expect(record!.completionMethodSnapshot).toBe('simple')
    expect(record!.periodKey).toBe('2026-12-25')
    expect(record!.status).toBe('completed')
    expect(record!.completedAt).toBe(NOW.toISOString())
    expect(record!.id).toBeTruthy()
  })

  it('prevents duplicate completion within the same period', () => {
    const quest = makeQuest()
    const first = buildCompletion(quest, [], undefined, NOW)!
    const second = buildCompletion(quest, [first], undefined, NOW)
    expect(second).toBeNull()
    expect(canCompleteQuest(quest, [first], undefined, NOW).ok).toBe(false)
  })

  it('allows a daily quest again on the next day', () => {
    const quest = makeQuest()
    const first = buildCompletion(quest, [], undefined, NOW)!
    const tomorrow = new Date(2026, 11, 26, 12, 0, 0)
    const second = buildCompletion(quest, [first], undefined, tomorrow)
    expect(second).not.toBeNull()
    expect(second!.periodKey).toBe('2026-12-26')
  })

  it('blocks weekly quests within the same week, allows next week', () => {
    const quest = makeQuest({ questType: 'weekly' })
    const first = buildCompletion(quest, [], undefined, NOW)!
    expect(first.periodKey).toBe('2026-12-21')

    const sunday = new Date(2026, 11, 27, 12, 0, 0)
    expect(buildCompletion(quest, [first], undefined, sunday)).toBeNull()

    const nextMonday = new Date(2026, 11, 28, 12, 0, 0)
    expect(buildCompletion(quest, [first], undefined, nextMonday)).not.toBeNull()
  })

  it('allows milestone quests only once ever', () => {
    const quest = makeQuest({ questType: 'milestone' })
    const first = buildCompletion(quest, [], undefined, NOW)!
    expect(first.periodKey).toBe('once')
    const muchLater = new Date(2030, 0, 1)
    expect(buildCompletion(quest, [first], undefined, muchLater)).toBeNull()
  })

  it('rejects archived quests', () => {
    const quest = makeQuest({ status: 'archived' })
    expect(buildCompletion(quest, [], undefined, NOW)).toBeNull()
    expect(canCompleteQuest(quest, [], undefined, NOW).reason).toBe(
      'Quest is archived',
    )
  })

  it('rejects a missing quest', () => {
    expect(canCompleteQuest(undefined, [], undefined, NOW).ok).toBe(false)
  })
})

describe('target-based completion', () => {
  const durationQuest = makeQuest({
    completionMethod: 'duration',
    targetValue: 30,
    targetUnit: 'minutes',
  })
  const quantityQuest = makeQuest({
    completionMethod: 'quantity',
    targetValue: 10,
    targetUnit: 'pages',
  })

  it('normalizes duration targets to minutes', () => {
    expect(targetInBaseUnit(durationQuest)).toBe(30)
    const hoursQuest = makeQuest({
      completionMethod: 'duration',
      targetValue: 1,
      targetUnit: 'hours',
    })
    expect(targetInBaseUnit(hoursQuest)).toBe(60)
  })

  it('normalizes actual duration input to minutes', () => {
    expect(actualInBaseUnit(durationQuest, 1.5, 'hours')).toBe(90)
    expect(actualInBaseUnit(durationQuest, 45, 'minutes')).toBe(45)
  })

  it('rejects duration below target, accepts at/above', () => {
    expect(buildCompletion(durationQuest, [], 29, NOW)).toBeNull()
    expect(buildCompletion(durationQuest, [], 30, NOW)).not.toBeNull()
    expect(buildCompletion(durationQuest, [], 45, NOW)).not.toBeNull()
  })

  it('rejects quantity below target, accepts at/above', () => {
    expect(buildCompletion(quantityQuest, [], 9, NOW)).toBeNull()
    expect(buildCompletion(quantityQuest, [], 10, NOW)).not.toBeNull()
    expect(buildCompletion(quantityQuest, [], 15, NOW)).not.toBeNull()
  })

  it('stores the normalized actual value on the record', () => {
    const hoursQuest = makeQuest({
      id: 'q2',
      completionMethod: 'duration',
      targetValue: 1,
      targetUnit: 'hours',
    })
    const record = buildCompletion(hoursQuest, [], 90, NOW)!
    expect(record.actualValue).toBe(90)
  })
})

describe('undo and recompletion', () => {
  it('ignores reversed records, allowing recompletion', () => {
    const quest = makeQuest()
    const first = buildCompletion(quest, [], undefined, NOW)!
    const reversed: QuestCompletion = {
      ...first,
      status: 'reversed',
      reversedAt: NOW.toISOString(),
    }
    expect(hasCompletionForPeriod(quest, [reversed], NOW)).toBe(false)
    const second = buildCompletion(quest, [reversed], undefined, NOW)
    expect(second).not.toBeNull()
    expect(second!.id).not.toBe(first.id)
  })
})

describe('snapshots and selectors', () => {
  it('keeps snapshots when the quest is later edited', () => {
    const quest = makeQuest({ title: 'Original title' })
    const record = buildCompletion(quest, [], undefined, NOW)!
    // Simulate editing the quest afterwards
    quest.title = 'Edited title'
    expect(record.questTitleSnapshot).toBe('Original title')
  })

  it('completionForPeriod only matches active records', () => {
    const quest = makeQuest()
    const record = buildCompletion(quest, [], undefined, NOW)!
    const otherDay = new Date(2026, 11, 26)
    expect(completionForPeriod('q1', '2026-12-25', [record])?.id).toBe(record.id)
    expect(completionForPeriod('q1', '2026-12-26', [record])).toBeUndefined()
    expect(completionForPeriod('other', '2026-12-25', [record])).toBeUndefined()
    expect(latestCompletionForPeriod(quest, [record], otherDay)).toBeUndefined()
  })

  it('recentCompletions sorts newest first and skips reversed', () => {
    const quest = makeQuest()
    const a = { ...buildCompletion(quest, [], undefined, new Date(2026, 11, 20))!, id: 'a' }
    const b = { ...buildCompletion(quest, [], undefined, new Date(2026, 11, 24))!, id: 'b' }
    const reversed = { ...a, status: 'reversed' as const }
    const sorted = recentCompletions([a, reversed, b])
    expect(sorted.map((c) => c.id)).toEqual(['b', 'a'])
  })
})

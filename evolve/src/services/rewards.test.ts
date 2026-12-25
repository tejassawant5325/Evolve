import { beforeEach, describe, expect, it } from 'vitest'
import type {
  AttributeId,
  ProgressionState,
  QuestCompletion,
  RewardEvent,
  XPTransaction,
} from '../types'
import { buildRewardEvent, getRewardPresentation } from './rewards'
import { useRewardStore } from '../store/rewardStore'

const makeCompletion = (
  overrides: Partial<QuestCompletion> = {},
): QuestCompletion => ({
  id: 'c1',
  questId: 'q1',
  questTitleSnapshot: 'Morning pages',
  primaryAttributeSnapshot: 'focus',
  difficultySnapshot: 'normal',
  completionMethodSnapshot: 'simple',
  periodKey: '2026-12-25',
  completedAt: '2026-12-25T12:00:00.000Z',
  status: 'completed',
  ...overrides,
})

const makeTx = (overrides: Partial<XPTransaction> = {}): XPTransaction => ({
  id: 'tx1',
  completionId: 'c1',
  questId: 'q1',
  questTitleSnapshot: 'Morning pages',
  transactionType: 'reward',
  characterXPDelta: 25,
  primaryAttribute: 'focus',
  attributeXPDelta: 25,
  createdAt: '2026-12-25T12:00:00.000Z',
  ...overrides,
})

const state = (
  characterLevel: number,
  characterRank: string,
  attributeLevels: Partial<Record<AttributeId, number>> = {},
): ProgressionState => ({
  characterLevel,
  characterRank,
  attributeLevels: {
    strength: 1,
    intelligence: 1,
    focus: 1,
    discipline: 1,
    vitality: 1,
    ...attributeLevels,
  },
})

const makeEvent = (overrides: Partial<RewardEvent> = {}): RewardEvent => ({
  id: 'e1',
  xpTransactionId: 'tx1',
  completionId: 'c1',
  questTitle: 'Morning pages',
  characterXP: 25,
  primaryAttribute: 'focus',
  attributeXP: 25,
  previousCharacterLevel: 1,
  newCharacterLevel: 1,
  previousAttributeLevel: 1,
  newAttributeLevel: 1,
  previousRank: 'Novice',
  newRank: 'Novice',
  timestamp: '2026-12-25T12:00:00.000Z',
  ...overrides,
})

describe('buildRewardEvent', () => {
  it('captures committed XP values and level transitions', () => {
    const event = buildRewardEvent({
      completion: makeCompletion(),
      transaction: makeTx({ characterXPDelta: 50, attributeXPDelta: 50 }),
      before: state(4, 'Novice', { focus: 2 }),
      after: state(5, 'Novice', { focus: 3 }),
    })
    expect(event.xpTransactionId).toBe('tx1')
    expect(event.completionId).toBe('c1')
    expect(event.characterXP).toBe(50)
    expect(event.attributeXP).toBe(50)
    expect(event.primaryAttribute).toBe('focus')
    expect(event.previousCharacterLevel).toBe(4)
    expect(event.newCharacterLevel).toBe(5)
    expect(event.previousAttributeLevel).toBe(2)
    expect(event.newAttributeLevel).toBe(3)
    expect(event.previousRank).toBe('Novice')
    expect(event.newRank).toBe('Novice')
  })

  it('generates a unique event id per call', () => {
    const input = {
      completion: makeCompletion(),
      transaction: makeTx(),
      before: state(1, 'Novice'),
      after: state(1, 'Novice'),
    }
    expect(buildRewardEvent(input).id).not.toBe(buildRewardEvent(input).id)
  })
})

describe('getRewardPresentation', () => {
  it('returns completion when nothing leveled', () => {
    expect(getRewardPresentation(makeEvent()).kind).toBe('completion')
  })

  it('detects attribute level-up', () => {
    const p = getRewardPresentation(
      makeEvent({ previousAttributeLevel: 2, newAttributeLevel: 3 }),
    )
    expect(p.kind).toBe('attribute')
    expect(p.attributeLevelsGained).toBe(1)
  })

  it('detects character level-up', () => {
    const p = getRewardPresentation(
      makeEvent({ previousCharacterLevel: 4, newCharacterLevel: 5 }),
    )
    expect(p.kind).toBe('levelup')
    expect(p.characterLevelsGained).toBe(1)
  })

  it('handles multiple level-ups from one reward', () => {
    const p = getRewardPresentation(
      makeEvent({ previousCharacterLevel: 3, newCharacterLevel: 6 }),
    )
    expect(p.kind).toBe('levelup')
    expect(p.characterLevelsGained).toBe(3)
  })

  it('rank advancement outranks character level-up', () => {
    const p = getRewardPresentation(
      makeEvent({
        previousCharacterLevel: 5,
        newCharacterLevel: 6,
        previousRank: 'Novice',
        newRank: 'Adventurer',
      }),
    )
    expect(p.kind).toBe('rank')
    expect(p.rankAdvanced).toBe(true)
    expect(p.characterLevelsGained).toBe(1)
  })
})

describe('rewardStore', () => {
  beforeEach(() => {
    useRewardStore.setState({ toasts: [], celebration: null, celebrationQueue: [] })
  })

  it('shows a success toast for a plain completion', () => {
    useRewardStore.getState().pushEvent(makeEvent())
    const s = useRewardStore.getState()
    expect(s.celebration).toBeNull()
    expect(s.toasts).toHaveLength(1)
    expect(s.toasts[0].tone).toBe('success')
    expect(s.toasts[0].xpDelta).toBe(25)
  })

  it('shows a prominent toast for attribute level-up', () => {
    useRewardStore
      .getState()
      .pushEvent(makeEvent({ newAttributeLevel: 3, previousAttributeLevel: 2 }))
    const s = useRewardStore.getState()
    expect(s.celebration).toBeNull()
    expect(s.toasts[0].tone).toBe('attribute')
  })

  it('shows a celebration for character level-up', () => {
    useRewardStore
      .getState()
      .pushEvent(makeEvent({ newCharacterLevel: 2, previousCharacterLevel: 1 }))
    const s = useRewardStore.getState()
    expect(s.celebration?.kind).toBe('levelup')
    expect(s.toasts).toHaveLength(0)
  })

  it('queues a second celebration instead of overlapping', () => {
    const store = useRewardStore.getState()
    store.pushEvent(
      makeEvent({ id: 'e1', xpTransactionId: 'tx1', newCharacterLevel: 2 }),
    )
    store.pushEvent(
      makeEvent({
        id: 'e2',
        xpTransactionId: 'tx2',
        completionId: 'c2',
        newCharacterLevel: 3,
        previousCharacterLevel: 2,
      }),
    )
    const s = useRewardStore.getState()
    expect(s.celebration?.event.id).toBe('e1')
    expect(s.celebrationQueue).toHaveLength(1)
    expect(s.celebrationQueue[0].event.id).toBe('e2')
  })

  it('promotes the queued celebration on dismiss', () => {
    const store = useRewardStore.getState()
    store.pushEvent(makeEvent({ id: 'e1', newCharacterLevel: 2 }))
    store.pushEvent(
      makeEvent({ id: 'e2', xpTransactionId: 'tx2', newCharacterLevel: 3 }),
    )
    store.dismissCelebration()
    const s = useRewardStore.getState()
    expect(s.celebration?.event.id).toBe('e2')
    expect(s.celebrationQueue).toHaveLength(0)
  })

  it('prevents duplicate presentation for the same XP transaction', () => {
    const store = useRewardStore.getState()
    store.pushEvent(makeEvent())
    store.pushEvent(makeEvent())
    expect(useRewardStore.getState().toasts).toHaveLength(1)
  })

  it('pushReversal adds a neutral toast', () => {
    useRewardStore
      .getState()
      .pushReversal({ completionId: 'c1', xpDelta: -25, questTitle: 'Morning pages' })
    const s = useRewardStore.getState()
    expect(s.toasts[0].tone).toBe('reversal')
    expect(s.toasts[0].xpDelta).toBe(-25)
    expect(s.celebration).toBeNull()
  })

  it('dismissForCompletion removes pending celebrations and toasts', () => {
    const store = useRewardStore.getState()
    store.pushEvent(makeEvent({ id: 'e1', completionId: 'c1', newCharacterLevel: 2 }))
    store.pushEvent(
      makeEvent({
        id: 'e2',
        xpTransactionId: 'tx2',
        completionId: 'c2',
        newCharacterLevel: 3,
      }),
    )
    store.pushEvent(makeEvent({ id: 'e3', xpTransactionId: 'tx3', completionId: 'c1' }))
    store.dismissForCompletion('c1')
    const s = useRewardStore.getState()
    // The unrelated queued celebration (c2) is promoted.
    expect(s.celebration?.event.completionId).toBe('c2')
    expect(s.celebrationQueue).toHaveLength(0)
    expect(s.toasts.filter((t) => t.id.includes('c1'))).toHaveLength(0)
  })
})

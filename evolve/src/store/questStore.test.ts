import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { QuestDefinition } from '../types'
import { seedQuests } from '../data/seedQuests'

const STORAGE_KEY = 'evolve-quests'

function createLocalStorageStub() {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
  }
}

let storage: ReturnType<typeof createLocalStorageStub>
let useQuestStore: typeof import('./questStore').useQuestStore

beforeEach(async () => {
  storage = createLocalStorageStub()
  vi.stubGlobal('localStorage', storage)
  vi.resetModules()
  const mod = await import('./questStore')
  useQuestStore = mod.useQuestStore
  // Allow persist middleware's async hydration to settle
  await new Promise((resolve) => setTimeout(resolve, 0))
})

const makeDraft = (overrides = {}) => ({
  title: 'Test quest',
  primaryAttribute: 'focus' as const,
  questType: 'daily' as const,
  completionMethod: 'simple' as const,
  difficulty: 'easy' as const,
  ...overrides,
})

describe('quest store', () => {
  it('seeds sample quests when no persisted state exists', () => {
    expect(useQuestStore.getState().quests).toHaveLength(seedQuests.length)
    expect(useQuestStore.getState().completions).toEqual([])
  })

  it('does not overwrite persisted user quests with seeds', async () => {
    const custom: QuestDefinition = {
      id: 'user-quest',
      title: 'My own quest',
      primaryAttribute: 'vitality',
      questType: 'milestone',
      completionMethod: 'simple',
      difficulty: 'epic',
      status: 'active',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { quests: [custom], completions: [] }, version: 0 }),
    )
    vi.resetModules()
    const mod = await import('./questStore')
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(mod.useQuestStore.getState().quests).toEqual([custom])
  })

  it('adds a quest and persists it', () => {
    const quest = useQuestStore.getState().addQuest(makeDraft())
    expect(quest.id).toBeTruthy()
    expect(quest.status).toBe('active')
    expect(useQuestStore.getState().quests).toHaveLength(seedQuests.length + 1)

    const persisted = JSON.parse(storage.getItem(STORAGE_KEY)!)
    expect(persisted.state.quests).toHaveLength(seedQuests.length + 1)
    expect(persisted.state.completions).toEqual([])
  })

  it('completes a simple quest once per period', () => {
    const { quests, completeQuest } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const record = completeQuest(quest.id)
    expect(record).not.toBeNull()
    expect(record!.questTitleSnapshot).toBe(quest.title)
    expect(useQuestStore.getState().completions).toHaveLength(1)

    // Rapid repeat click — duplicate prevented inside the action
    expect(completeQuest(quest.id)).toBeNull()
    expect(useQuestStore.getState().completions).toHaveLength(1)
  })

  it('rejects completion for archived quests', () => {
    const { quests, setQuestStatus, completeQuest } = useQuestStore.getState()
    const quest = quests[0]
    setQuestStatus(quest.id, 'archived')
    expect(completeQuest(quest.id)).toBeNull()
    expect(useQuestStore.getState().completions).toHaveLength(0)
  })

  it('enforces duration targets', () => {
    const { quests, completeQuest } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'duration')!
    // Seed: 30 minutes target → 29 fails, 30 passes
    expect(completeQuest(quest.id, 29)).toBeNull()
    const record = completeQuest(quest.id, 30)
    expect(record).not.toBeNull()
    expect(record!.actualValue).toBe(30)
  })

  it('reverses a completion and allows recompletion', () => {
    const { quests, completeQuest, reverseCompletion } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const record = completeQuest(quest.id)!
    reverseCompletion(record.id)

    const stored = useQuestStore.getState().completions[0]
    expect(stored.status).toBe('reversed')
    expect(stored.reversedAt).toBeTruthy()
    // History is preserved, not deleted
    expect(useQuestStore.getState().completions).toHaveLength(1)

    const second = completeQuest(quest.id)
    expect(second).not.toBeNull()
    expect(useQuestStore.getState().completions).toHaveLength(2)
  })

  it('persists completions across a simulated reload', async () => {
    const { quests, completeQuest } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!
    completeQuest(quest.id)

    // Simulate reload: fresh module instance reads the same storage
    vi.resetModules()
    const mod = await import('./questStore')
    await new Promise((resolve) => setTimeout(resolve, 0))
    const reloaded = mod.useQuestStore.getState()
    expect(reloaded.completions).toHaveLength(1)
    expect(reloaded.completions[0].questTitleSnapshot).toBe(quest.title)
  })
})

describe('XP transaction ledger', () => {
  it('creates a reward transaction atomically with the completion', () => {
    const { quests, completeQuest } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const completion = completeQuest(quest.id)!
    const txs = useQuestStore.getState().xpTransactions

    expect(txs).toHaveLength(1)
    expect(txs[0].completionId).toBe(completion.id)
    expect(txs[0].transactionType).toBe('reward')
    expect(txs[0].characterXPDelta).toBe(25) // 'normal' seed quest
    expect(txs[0].questTitleSnapshot).toBe(quest.title)
  })

  it('allocates XP to the quest primary attribute', () => {
    const { addQuest, completeQuest } = useQuestStore.getState()
    const quest = addQuest(
      makeDraft({ primaryAttribute: 'intelligence', difficulty: 'epic' }),
    )
    completeQuest(quest.id)

    const tx = useQuestStore.getState().xpTransactions[0]
    expect(tx.primaryAttribute).toBe('intelligence')
    expect(tx.attributeXPDelta).toBe(100)
    expect(tx.characterXPDelta).toBe(100)
  })

  it('prevents duplicate rewards for rapid repeat completions', () => {
    const { quests, completeQuest } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    completeQuest(quest.id)
    completeQuest(quest.id) // rejected — already completed this period

    expect(useQuestStore.getState().xpTransactions).toHaveLength(1)
  })

  it('reverses XP exactly once on undo', () => {
    const { quests, completeQuest, reverseCompletion } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const completion = completeQuest(quest.id)!
    const reversal = reverseCompletion(completion.id)!

    expect(reversal.transactionType).toBe('reversal')
    expect(reversal.characterXPDelta).toBe(-25)
    expect(reversal.reversesTransactionId).toBe(
      useQuestStore.getState().xpTransactions[0].id,
    )

    // Second undo attempt — completion already reversed, no new tx
    expect(reverseCompletion(completion.id)).toBeNull()
    expect(useQuestStore.getState().xpTransactions).toHaveLength(2)
  })

  it('awards a fresh reward when a reversed quest is completed again', () => {
    const { quests, completeQuest, reverseCompletion } = useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const first = completeQuest(quest.id)!
    reverseCompletion(first.id)
    const second = completeQuest(quest.id)!

    const txs = useQuestStore.getState().xpTransactions
    expect(second.id).not.toBe(first.id)
    expect(txs.filter((t) => t.transactionType === 'reward')).toHaveLength(2)
    expect(txs.filter((t) => t.transactionType === 'reversal')).toHaveLength(1)
    // Net XP back to one reward
    expect(txs.reduce((s, t) => s + t.characterXPDelta, 0)).toBe(25)
  })

  it('reversal uses original XP even after quest difficulty changes', () => {
    const { quests, completeQuest, updateQuest, reverseCompletion } =
      useQuestStore.getState()
    const quest = quests.find((q) => q.completionMethod === 'simple')!

    const completion = completeQuest(quest.id)! // normal → 25 XP
    updateQuest(quest.id, {
      ...makeDraft(),
      title: quest.title,
      primaryAttribute: quest.primaryAttribute,
      questType: quest.questType,
      completionMethod: quest.completionMethod,
      difficulty: 'epic', // now worth 100 — must NOT affect the reversal
    })
    const reversal = reverseCompletion(completion.id)!
    expect(reversal.characterXPDelta).toBe(-25)
  })

  it('creates no transactions for archived or invalid completions', () => {
    const { quests, setQuestStatus, completeQuest } = useQuestStore.getState()
    const quest = quests[0]
    setQuestStatus(quest.id, 'archived')
    expect(completeQuest(quest.id)).toBeNull()
    expect(useQuestStore.getState().xpTransactions).toHaveLength(0)
    expect(useQuestStore.getState().completions).toHaveLength(0)
  })
})

describe('XP ledger migration (persisted v0 → v1)', () => {
  const completionFixture = (
    id: string,
    status: 'completed' | 'reversed',
    reversedAt?: string,
  ) => ({
    id,
    questId: 'q-user',
    questTitleSnapshot: 'Legacy quest',
    primaryAttributeSnapshot: 'discipline',
    difficultySnapshot: 'challenging',
    completionMethodSnapshot: 'simple',
    periodKey: 'once',
    completedAt: '2026-06-01T10:00:00.000Z',
    status,
    reversedAt,
  })

  it('rebuilds rewards for existing completions without duplicating', async () => {
    const completions = [
      completionFixture('c-done', 'completed'),
      completionFixture('c-reversed', 'reversed', '2026-06-02T10:00:00.000Z'),
    ]
    const quests = [
      {
        id: 'q-user',
        title: 'Legacy quest',
        primaryAttribute: 'discipline',
        questType: 'milestone',
        completionMethod: 'simple',
        difficulty: 'challenging',
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: { quests, completions }, // v0 shape: no xpTransactions, no version
        version: 0,
      }),
    )

    vi.resetModules()
    const mod = await import('./questStore')
    await new Promise((resolve) => setTimeout(resolve, 0))
    const state = mod.useQuestStore.getState()

    // 1 reward for the completed + reward & reversal for the reversed
    expect(state.xpTransactions).toHaveLength(3)
    expect(state.quests).toEqual(quests)
    expect(state.completions).toHaveLength(2)

    const rewards = state.xpTransactions.filter(
      (t) => t.transactionType === 'reward',
    )
    const reversals = state.xpTransactions.filter(
      (t) => t.transactionType === 'reversal',
    )
    expect(rewards).toHaveLength(2)
    expect(reversals).toHaveLength(1)
    // challenging = 50 XP, from snapshots
    expect(rewards.every((t) => t.characterXPDelta === 50)).toBe(true)
    expect(reversals[0].characterXPDelta).toBe(-50)
    expect(reversals[0].reversesTransactionId).toBe(
      rewards.find((r) => r.completionId === 'c-reversed')!.id,
    )

    // Net balance: one reversed pair cancels out → 50 XP total
    expect(state.xpTransactions.reduce((s, t) => s + t.characterXPDelta, 0)).toBe(50)
  })

  it('is idempotent across repeated initialization', async () => {
    const completions = [completionFixture('c1', 'completed')]
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: { quests: [], completions },
        version: 0,
      }),
    )

    vi.resetModules()
    const mod1 = await import('./questStore')
    await new Promise((resolve) => setTimeout(resolve, 0))
    const first = mod1.useQuestStore.getState().xpTransactions
    expect(first).toHaveLength(1)

    // Simulate a second load over the same persisted data
    vi.resetModules()
    const mod2 = await import('./questStore')
    await new Promise((resolve) => setTimeout(resolve, 0))
    const second = mod2.useQuestStore.getState().xpTransactions
    expect(second).toHaveLength(1)
    expect(second[0].id).toBe(first[0].id) // deterministic migration IDs
  })
})

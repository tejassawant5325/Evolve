import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type {
  QuestCompletion,
  QuestDefinition,
  QuestStatus,
  XPTransaction,
} from '../types'
import { seedQuests } from '../data/seedQuests'
import { buildCompletion } from '../services/completions'
import {
  buildReversalTransaction,
  buildRewardTransaction,
  rewardForCompletion,
} from '../services/xp'
import { xpForDifficulty } from '../data/xpRewards'

export interface QuestDraft {
  title: string
  description?: string
  primaryAttribute: QuestDefinition['primaryAttribute']
  questType: QuestDefinition['questType']
  completionMethod: QuestDefinition['completionMethod']
  difficulty: QuestDefinition['difficulty']
  targetValue?: number
  targetUnit?: string
}

interface QuestState {
  quests: QuestDefinition[]
  completions: QuestCompletion[]
  /** Append-only XP ledger — the source of truth for all XP balances. */
  xpTransactions: XPTransaction[]
  addQuest: (draft: QuestDraft) => QuestDefinition
  updateQuest: (id: string, draft: QuestDraft) => void
  setQuestStatus: (id: string, status: QuestStatus) => void
  /**
   * Create a completion record AND its XP reward transaction as one
   * atomic update. `actualValue` must be normalized to the quest's
   * base unit (minutes for duration, raw quantity otherwise) — see
   * services/completions.actualInBaseUnit. Returns the completion, or
   * null when validation fails.
   */
  completeQuest: (
    questId: string,
    actualValue?: number,
  ) => QuestCompletion | null
  /**
   * Reverse a completion: appends a reversal transaction mirroring the
   * original reward and marks the completion reversed. History is
   * preserved; repeated calls are no-ops.
   */
  reverseCompletion: (completionId: string) => XPTransaction | null
}

const now = () => new Date().toISOString()

const toDefinition = (draft: QuestDraft, base?: QuestDefinition): QuestDefinition => ({
  id: base?.id ?? crypto.randomUUID(),
  title: draft.title.trim(),
  description: draft.description?.trim() || undefined,
  primaryAttribute: draft.primaryAttribute,
  questType: draft.questType,
  completionMethod: draft.completionMethod,
  difficulty: draft.difficulty,
  targetValue:
    draft.completionMethod === 'simple' ? undefined : draft.targetValue,
  targetUnit:
    draft.completionMethod === 'simple' ? undefined : draft.targetUnit,
  status: base?.status ?? 'active',
  createdAt: base?.createdAt ?? now(),
  updatedAt: now(),
})

interface PersistedSlice {
  quests?: QuestDefinition[]
  completions?: QuestCompletion[]
  xpTransactions?: XPTransaction[]
}

const PERSIST_VERSION = 1

/**
 * Rebuild XP transactions for completion records that predate the
 * ledger (persisted schema v0). Rewards are derived from the
 * completion's own snapshots; reversed completions get a matching
 * reward+reversal pair. Idempotent — only runs when xpTransactions is
 * absent, and skips completions that already have a reward.
 */
function migrateV0toV1(persisted: PersistedSlice): PersistedSlice {
  const completions = persisted.completions ?? []
  const quests = persisted.quests ?? seedQuests
  const existing = persisted.xpTransactions ?? []

  if (existing.length > 0) {
    return { quests, completions, xpTransactions: existing }
  }

  const rewardedCompletionIds = new Set<string>()
  const transactions: XPTransaction[] = []

  const sorted = [...completions].sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  )

  for (const completion of sorted) {
    if (rewardedCompletionIds.has(completion.id)) continue
    rewardedCompletionIds.add(completion.id)

    const xp = xpForDifficulty(completion.difficultySnapshot)
    // Deterministic IDs keep repeated migrations idempotent.
    const reward: XPTransaction = {
      id: `mig-${completion.id}-reward`,
      completionId: completion.id,
      questId: completion.questId,
      questTitleSnapshot: completion.questTitleSnapshot,
      transactionType: 'reward',
      characterXPDelta: xp,
      primaryAttribute: completion.primaryAttributeSnapshot,
      attributeXPDelta: xp,
      createdAt: completion.completedAt,
    }
    transactions.push(reward)

    if (completion.status === 'reversed') {
      transactions.push({
        id: `mig-${completion.id}-reversal`,
        completionId: completion.id,
        questId: completion.questId,
        questTitleSnapshot: completion.questTitleSnapshot,
        transactionType: 'reversal',
        characterXPDelta: -xp,
        primaryAttribute: completion.primaryAttributeSnapshot,
        attributeXPDelta: -xp,
        reversesTransactionId: reward.id,
        // reversedAt is always set by reverseCompletion; fall back to
        // completedAt rather than dropping the pair.
        createdAt: completion.reversedAt ?? completion.completedAt,
      })
    }
  }

  return { quests, completions, xpTransactions: transactions }
}

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: seedQuests,
      completions: [],
      xpTransactions: [],

      addQuest: (draft) => {
        const quest = toDefinition(draft)
        set((state) => ({ quests: [...state.quests, quest] }))
        return quest
      },

      updateQuest: (id, draft) => {
        set((state) => ({
          quests: state.quests.map((quest) =>
            quest.id === id ? toDefinition(draft, quest) : quest,
          ),
        }))
      },

      setQuestStatus: (id, status) => {
        set((state) => ({
          quests: state.quests.map((quest) =>
            quest.id === id
              ? { ...quest, status, updatedAt: now() }
              : quest,
          ),
        }))
      },

      completeQuest: (questId, actualValue) => {
        const state = get()
        const quest = state.quests.find((q) => q.id === questId)
        const completion = quest
          ? buildCompletion(quest, state.completions, actualValue)
          : null
        if (!completion) return null

        // Reward is built from the completion's snapshots, so quest edits
        // afterwards can never change what was awarded.
        const reward = buildRewardTransaction(completion, state.xpTransactions)
        if (!reward) return null

        // Single atomic update — a completion can never exist without
        // its XP reward, and vice versa.
        set((s) => ({
          completions: [...s.completions, completion],
          xpTransactions: [...s.xpTransactions, reward],
        }))
        return completion
      },

      reverseCompletion: (completionId) => {
        const state = get()
        const completion = state.completions.find(
          (c) => c.id === completionId && c.status === 'completed',
        )
        if (!completion) return null

        const reward = rewardForCompletion(completionId, state.xpTransactions)
        const reversal = reward
          ? buildReversalTransaction(reward, state.xpTransactions)
          : null

        set((s) => ({
          completions: s.completions.map((c) =>
            c.id === completionId
              ? { ...c, status: 'reversed' as const, reversedAt: now() }
              : c,
          ),
          xpTransactions: reversal
            ? [...s.xpTransactions, reversal]
            : s.xpTransactions,
        }))
        return reversal
      },
    }),
    {
      name: 'evolve-quests',
      version: PERSIST_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        quests: state.quests,
        completions: state.completions,
        xpTransactions: state.xpTransactions,
      }),
      migrate: (persisted, version) => {
        const slice = (persisted ?? {}) as PersistedSlice
        if (version < 1) return migrateV0toV1(slice)
        return {
          quests: slice.quests ?? seedQuests,
          completions: slice.completions ?? [],
          xpTransactions: slice.xpTransactions ?? [],
        }
      },
    },
  ),
)

// Convenience selectors
export const selectActiveQuests = (state: QuestState) =>
  state.quests.filter((q) => q.status === 'active')

export const getQuestById = (state: QuestState, id: string) =>
  state.quests.find((q) => q.id === id)

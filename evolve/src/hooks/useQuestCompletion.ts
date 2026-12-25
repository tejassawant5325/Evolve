import { useCallback, useState } from 'react'
import type { QuestDefinition } from '../types'
import { useQuestStore } from '../store/questStore'
import { useRewardStore } from '../store/rewardStore'
import {
  actualInBaseUnit,
  hasCompletionForPeriod,
  latestCompletionForPeriod,
} from '../services/completions'
import { rewardForCompletion } from '../services/xp'
import { progressionStateFromTransactions } from '../services/progression'
import { buildRewardEvent } from '../services/rewards'

/**
 * Shared quest-completion interaction logic used by the Dashboard and
 * Quest Journal so both stay in sync through the same store actions.
 *
 * - Simple quests complete immediately.
 * - Duration/quantity quests open a logging dialog (loggingQuest).
 * - Toggling a completed quest reverses its current-period record.
 * - Successful completions emit a transient RewardEvent for the reward UI.
 */
export function useQuestCompletion() {
  const quests = useQuestStore((s) => s.quests)
  const completions = useQuestStore((s) => s.completions)
  const completeQuest = useQuestStore((s) => s.completeQuest)
  const reverseCompletion = useQuestStore((s) => s.reverseCompletion)

  const [loggingQuest, setLoggingQuest] = useState<QuestDefinition | null>(null)

  const isCompleted = useCallback(
    (quest: QuestDefinition) => hasCompletionForPeriod(quest, completions),
    [completions],
  )

  const complete = useCallback(
    (questId: string, actualValue?: number) => {
      const beforeTxs = useQuestStore.getState().xpTransactions
      const before = progressionStateFromTransactions(beforeTxs)
      const completion = completeQuest(questId, actualValue)
      if (!completion) return
      const state = useQuestStore.getState()
      const transaction = rewardForCompletion(completion.id, state.xpTransactions)
      if (!transaction) return
      const after = progressionStateFromTransactions(state.xpTransactions)
      useRewardStore.getState().pushEvent(
        buildRewardEvent({ completion, transaction, before, after }),
      )
    },
    [completeQuest],
  )

  const undo = useCallback(
    (completionId: string) => {
      const reversal = reverseCompletion(completionId)
      if (!reversal) return
      const completion = useQuestStore
        .getState()
        .completions.find((c) => c.id === completionId)
      useRewardStore.getState().dismissForCompletion(completionId)
      useRewardStore.getState().pushReversal({
        completionId,
        xpDelta: reversal.characterXPDelta,
        questTitle: completion?.questTitleSnapshot ?? 'Quest',
      })
    },
    [reverseCompletion],
  )

  const requestToggle = useCallback(
    (quest: QuestDefinition) => {
      if (quest.status !== 'active') return
      if (isCompleted(quest)) {
        const record = latestCompletionForPeriod(quest, completions)
        if (record) undo(record.id)
        return
      }
      if (quest.completionMethod === 'simple') {
        complete(quest.id)
        return
      }
      setLoggingQuest(quest)
    },
    [completions, complete, isCompleted, undo],
  )

  const closeLogging = useCallback(() => setLoggingQuest(null), [])

  /** Confirm a logged actual value (raw input + optional unit). */
  const confirmLog = useCallback(
    (value: number, unit?: string) => {
      if (!loggingQuest) return
      const actual = actualInBaseUnit(loggingQuest, value, unit)
      complete(loggingQuest.id, actual)
      setLoggingQuest(null)
    },
    [complete, loggingQuest],
  )

  return {
    quests,
    completions,
    isCompleted,
    requestToggle,
    loggingQuest,
    closeLogging,
    confirmLog,
  }
}

import { create } from 'zustand'
import type { RewardEvent } from '../types'
import type { CelebrationKind } from '../services/rewards'
import { getRewardPresentation } from '../services/rewards'

export type ToastTone = 'success' | 'attribute' | 'reversal' | 'info'

export interface RewardToast {
  id: string
  tone: ToastTone
  title: string
  message?: string
  xpDelta?: number
  attributeId?: RewardEvent['primaryAttribute']
  /** Auto-dismiss delay; defaults handled by the viewport. */
  durationMs?: number
}

export interface Celebration {
  event: RewardEvent
  kind: Exclude<CelebrationKind, 'completion'>
}

interface RewardUiState {
  toasts: RewardToast[]
  celebration: Celebration | null
  celebrationQueue: Celebration[]
  /** Called once per committed reward transaction. */
  pushEvent: (event: RewardEvent) => void
  /** Neutral feedback for a reversed completion. */
  pushReversal: (input: { completionId: string; xpDelta: number; questTitle: string }) => void
  dismissToast: (id: string) => void
  dismissCelebration: () => void
  /** Remove any pending/displayed celebration or toast for a completion (undo). */
  dismissForCompletion: (completionId: string) => void
}

const TOAST_DEFAULT_MS = 2800
const ATTRIBUTE_TOAST_MS = 3600

function eventToCelebration(event: RewardEvent): Celebration | null {
  const presentation = getRewardPresentation(event)
  if (presentation.kind === 'rank' || presentation.kind === 'levelup') {
    return { event, kind: presentation.kind }
  }
  return null
}

export const useRewardStore = create<RewardUiState>()((set, get) => ({
  toasts: [],
  celebration: null,
  celebrationQueue: [],

  pushEvent: (event) => {
    // Duplicate prevention: one presentation per XP transaction per session.
    const state = get()
    const seen =
      state.celebration?.event.xpTransactionId === event.xpTransactionId ||
      state.celebrationQueue.some((c) => c.event.xpTransactionId === event.xpTransactionId) ||
      state.toasts.some((t) => t.id === `tx-${event.xpTransactionId}`)
    if (seen) return

    const celebration = eventToCelebration(event)
    const presentation = getRewardPresentation(event)

    if (celebration) {
      set((s) =>
        s.celebration
          ? { celebrationQueue: [...s.celebrationQueue, celebration] }
          : { celebration },
      )
      // Attribute level-ups are still surfaced inside the celebration;
      // no separate toast needed for rank/levelup events.
      return
    }

    if (presentation.kind === 'attribute') {
      set((s) => ({
        toasts: [
          ...s.toasts,
          {
            id: `tx-${event.xpTransactionId}`,
            tone: 'attribute',
            title: 'Attribute Level Up!',
            message: `${event.questTitle} — ${event.attributeXP > 0 ? `+${event.attributeXP} attribute XP` : ''}`,
            xpDelta: event.characterXP,
            attributeId: event.primaryAttribute,
            durationMs: ATTRIBUTE_TOAST_MS,
          },
        ],
      }))
      return
    }

    set((s) => ({
      toasts: [
        ...s.toasts,
        {
          id: `tx-${event.xpTransactionId}`,
          tone: 'success',
          title: 'Quest Complete',
          message: event.questTitle,
          xpDelta: event.characterXP,
          attributeId: event.primaryAttribute,
          durationMs: TOAST_DEFAULT_MS,
        },
      ],
    }))
  },

  pushReversal: ({ completionId, xpDelta, questTitle }) => {
    set((s) => ({
      toasts: [
        ...s.toasts,
        {
          id: `rev-${completionId}-${Date.now()}`,
          tone: 'reversal',
          title: 'Completion reversed',
          message: questTitle,
          xpDelta,
          durationMs: TOAST_DEFAULT_MS,
        },
      ],
    }))
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  dismissCelebration: () =>
    set((s) => ({
      celebration: s.celebrationQueue[0] ?? null,
      celebrationQueue: s.celebrationQueue.slice(1),
    })),

  dismissForCompletion: (completionId) =>
    set((s) => {
      const removedActive = s.celebration?.event.completionId === completionId
      const filteredQueue = s.celebrationQueue.filter(
        (c) => c.event.completionId !== completionId,
      )
      return {
        celebration: removedActive ? (filteredQueue[0] ?? null) : s.celebration,
        celebrationQueue: removedActive ? filteredQueue.slice(1) : filteredQueue,
        toasts: s.toasts.filter((t) => !t.id.includes(completionId)),
      }
    }),
}))

export type IconName =
  | 'dashboard'
  | 'user'
  | 'journal'
  | 'attributes'
  | 'trophy'
  | 'settings'
  | 'dumbbell'
  | 'lightbulb'
  | 'target'
  | 'shield'
  | 'heart'
  | 'check'
  | 'menu'
  | 'close'
  | 'bolt'
  | 'clock'
  | 'plus'
  | 'search'
  | 'edit'
  | 'archive'
  | 'restore'

export type AttributeId =
  | 'strength'
  | 'intelligence'
  | 'focus'
  | 'discipline'
  | 'vitality'

/** Static attribute reference data. Levels/XP are derived from the ledger. */
export interface AttributeDef {
  id: AttributeId
  name: string
  description: string
  icon: IconName
}

export type QuestType = 'daily' | 'weekly' | 'milestone'

export type CompletionMethod = 'simple' | 'duration' | 'quantity'

export type Difficulty = 'easy' | 'normal' | 'challenging' | 'epic'

export type QuestStatus = 'active' | 'archived'

/**
 * A user-defined quest. Recurrence/completion history is tracked
 * separately via QuestCompletion records — never as a flag here.
 */
export interface QuestDefinition {
  id: string
  title: string
  description?: string
  primaryAttribute: AttributeId
  questType: QuestType
  completionMethod: CompletionMethod
  difficulty: Difficulty
  targetValue?: number
  /** 'minutes' | 'hours' for duration quests; free-text unit for quantity quests */
  targetUnit?: string
  status: QuestStatus
  createdAt: string
  updatedAt: string
}

export type CompletionStatus = 'completed' | 'reversed'

export type XPTransactionType = 'reward' | 'reversal'

/**
 * Append-only XP ledger entry. Rewards carry positive deltas, reversals
 * carry the corresponding negative deltas and reference the original
 * reward via reversesTransactionId. Transactions are never modified or
 * deleted — balances are always derived by summing deltas.
 */
export interface XPTransaction {
  id: string
  completionId: string
  questId: string
  questTitleSnapshot: string
  transactionType: XPTransactionType
  /** Signed character XP change (+reward / -reversal). */
  characterXPDelta: number
  primaryAttribute: AttributeId
  /** Signed attribute XP change, same magnitude as characterXPDelta. */
  attributeXPDelta: number
  reversesTransactionId?: string
  createdAt: string
}

/**
 * Immutable record of a quest being completed. Quest fields are stored
 * as snapshots so later edits to the quest definition never alter
 * historical activity. Undo marks status 'reversed' — records are
 * never deleted.
 */
export interface QuestCompletion {
  id: string
  questId: string
  questTitleSnapshot: string
  primaryAttributeSnapshot: AttributeId
  difficultySnapshot: Difficulty
  completionMethodSnapshot: CompletionMethod
  /** Recurrence bucket: local date 'YYYY-MM-DD' (daily), Monday-start
   *  week key (weekly), or 'once' (milestone). */
  periodKey: string
  targetValueSnapshot?: number
  targetUnitSnapshot?: string
  /** Actual logged value, normalized: minutes for duration quests,
   *  raw quantity for quantity quests. Undefined for simple quests. */
  actualValue?: number
  completedAt: string
  status: CompletionStatus
  reversedAt?: string
}

/** Result of the progression engine for a given XP total. */
export interface ProgressionResult {
  level: number
  /** Lifetime XP input to the calculation. */
  totalXP: number
  /** XP earned within the current level (not lifetime). */
  currentLevelXP: number
  requiredXPForNextLevel: number
  remainingXP: number
  /** 0–100, clamped. */
  progressPercentage: number
  nextLevel: number
}

export interface RankDef {
  id: string
  name: string
  minLevel: number
  description: string
}

/**
 * Transient reward event describing the result of one committed quest
 * completion. Generated only after the completion + XP transaction
 * commit; never persisted and never mutates domain state.
 */
export interface RewardEvent {
  id: string
  xpTransactionId: string
  completionId: string
  questTitle: string
  characterXP: number
  primaryAttribute: AttributeId
  attributeXP: number
  previousCharacterLevel: number
  newCharacterLevel: number
  previousAttributeLevel: number
  newAttributeLevel: number
  previousRank: string
  newRank: string
  timestamp: string
}

/** Snapshot of derived progression used for change detection. */
export interface ProgressionState {
  characterLevel: number
  characterRank: string
  attributeLevels: Record<AttributeId, number>
}

export interface ProgressionDiff {
  characterLevelDelta: number
  rankChanged: boolean
  previousRank: string | null
  newRank: string | null
  attributeLevelDeltas: Partial<Record<AttributeId, number>>
}

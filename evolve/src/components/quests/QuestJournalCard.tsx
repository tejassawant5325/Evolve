import type { QuestDefinition } from '../../types'
import { attributeById } from '../../data/attributes'
import {
  COMPLETION_METHOD_LABELS,
  DIFFICULTY_LABELS,
  QUEST_TYPE_LABELS,
  formatQuestTarget,
  questXpReward,
} from '../../data/questUtils'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { Icon } from '../common/Icon'

interface QuestJournalCardProps {
  quest: QuestDefinition
  /** Whether the quest is complete in its current period (active quests only). */
  completed?: boolean
  /** Complete / undo / open logging dialog — same flow as the Dashboard. */
  onToggleCompletion?: (quest: QuestDefinition) => void
  onEdit: (quest: QuestDefinition) => void
  onArchive: (id: string) => void
  onRestore: (id: string) => void
}

const difficultyBadgeVariant = {
  easy: 'success',
  normal: 'default',
  challenging: 'warning',
  epic: 'achievement',
} as const

export function QuestJournalCard({
  quest,
  completed = false,
  onToggleCompletion,
  onEdit,
  onArchive,
  onRestore,
}: QuestJournalCardProps) {
  const attribute = attributeById(quest.primaryAttribute)
  const isArchived = quest.status === 'archived'

  return (
    <Card
      className={[
        'flex flex-col gap-4 transition-opacity duration-(--duration-fast)',
        isArchived && 'opacity-70',
      ].join(' ')}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary">
          <Icon name={attribute?.icon ?? 'target'} className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-small font-semibold text-text">
            {quest.title}
          </h3>
          {quest.description && (
            <p className="mt-0.5 line-clamp-2 text-caption text-text-secondary">
              {quest.description}
            </p>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-accent/30 bg-accent/10 px-2 py-1 text-caption font-semibold text-accent tabular-nums">
          <Icon name="bolt" className="h-3.5 w-3.5" />
          {questXpReward(quest)} XP
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="default">{attribute?.name ?? quest.primaryAttribute}</Badge>
        <Badge variant="default">{QUEST_TYPE_LABELS[quest.questType]}</Badge>
        <Badge variant={difficultyBadgeVariant[quest.difficulty]}>
          {DIFFICULTY_LABELS[quest.difficulty]}
        </Badge>
        {!isArchived && completed && <Badge variant="success">Completed</Badge>}
        <Badge variant="default">
          {COMPLETION_METHOD_LABELS[quest.completionMethod]} ·{' '}
          {formatQuestTarget(quest)}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        {!isArchived && onToggleCompletion && (
          <Button
            variant={completed ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => onToggleCompletion(quest)}
            aria-pressed={completed}
          >
            {completed ? (
              <>
                <Icon name="check" className="h-4 w-4" />
                Done — Undo
              </>
            ) : (
              'Complete'
            )}
          </Button>
        )}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(quest)}
            aria-label={`Edit ${quest.title}`}
          >
            <Icon name="edit" className="h-4 w-4" />
            Edit
          </Button>
          {isArchived ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onRestore(quest.id)}
            aria-label={`Restore ${quest.title}`}
          >
            <Icon name="restore" className="h-4 w-4" />
            Restore
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onArchive(quest.id)}
            aria-label={`Archive ${quest.title}`}
          >
            <Icon name="archive" className="h-4 w-4" />
            Archive
          </Button>
        )}
        </div>
      </div>
    </Card>
  )
}

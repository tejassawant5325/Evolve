import type { QuestDefinition } from '../../types'
import { attributeById } from '../../data/attributes'
import { QUEST_TYPE_LABELS, formatQuestTarget, questXpReward } from '../../data/questUtils'
import { Button } from '../common/Button'
import { Icon } from '../common/Icon'

interface QuestCardProps {
  quest: QuestDefinition
  completed: boolean
  onToggle: (quest: QuestDefinition) => void
}

export function QuestCard({ quest, completed, onToggle }: QuestCardProps) {
  const attribute = attributeById(quest.primaryAttribute)

  return (
    <li
      className={[
        'flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3',
        'transition-colors duration-(--duration-fast)',
        completed && 'border-success/30 bg-surface/60',
      ].join(' ')}
    >
      <span
        className={[
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-md border',
          completed
            ? 'border-success/40 bg-success/10 text-success'
            : 'border-border bg-surface-elevated text-text-secondary',
        ].join(' ')}
      >
        <Icon name={attribute?.icon ?? 'target'} className="h-4.5 w-4.5" />
      </span>

      <div className="min-w-0 flex-1">
        <p
          className={[
            'truncate text-small font-medium',
            completed ? 'text-text-secondary line-through' : 'text-text',
          ].join(' ')}
        >
          {quest.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-caption text-text-secondary">
            {attribute?.name}
          </span>
          <span className="text-caption text-text-secondary">
            {QUEST_TYPE_LABELS[quest.questType]} · {formatQuestTarget(quest)}
          </span>
          <span className="inline-flex items-center gap-1 text-caption font-medium text-accent tabular-nums">
            <Icon name="bolt" className="h-3.5 w-3.5" />
            {questXpReward(quest)} XP
          </span>
        </div>
      </div>

      <Button
        variant={completed ? 'secondary' : 'primary'}
        size="sm"
        onClick={() => onToggle(quest)}
        aria-pressed={completed}
        className="shrink-0"
      >
        {completed ? (
          <>
            <Icon name="check" className="h-4 w-4" />
            Done
          </>
        ) : (
          'Complete'
        )}
      </Button>
    </li>
  )
}

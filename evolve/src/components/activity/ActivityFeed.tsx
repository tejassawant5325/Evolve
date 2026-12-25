import type { QuestCompletion } from '../../types'
import { attributeById } from '../../data/attributes'
import { xpRewardForCompletion } from '../../services/xp'
import { recentCompletions } from '../../services/completions'
import { Icon } from '../common/Icon'

interface ActivityFeedProps {
  completions: QuestCompletion[]
  limit?: number
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

/** Format the logged actual value for display, e.g. "45 min", "1.5 hrs", "12 pages". */
function formatActualValue(completion: QuestCompletion): string | null {
  if (completion.actualValue === undefined) return null
  if (completion.completionMethodSnapshot === 'duration') {
    const minutes = completion.actualValue
    if (minutes >= 60 && minutes % 60 === 0) {
      const hours = minutes / 60
      return hours === 1 ? '1 hr' : `${hours} hrs`
    }
    return minutes === 1 ? '1 min' : `${minutes} min`
  }
  const unit = completion.targetUnitSnapshot ?? ''
  return unit ? `${completion.actualValue} ${unit}` : `${completion.actualValue}`
}

export function ActivityFeed({ completions, limit = 6 }: ActivityFeedProps) {
  const entries = recentCompletions(completions, limit)

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary">
          <Icon name="clock" className="h-5 w-5" />
        </span>
        <p className="text-small text-text-secondary">
          No completed quests yet — your activity will appear here.
        </p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {entries.map((entry) => {
        const attribute = attributeById(entry.primaryAttributeSnapshot)
        const actual = formatActualValue(entry)
        return (
          <li
            key={entry.id}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
              <Icon name="bolt" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-small text-text">
                {entry.questTitleSnapshot}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-caption text-text-secondary">
                <span>{attribute?.name ?? entry.primaryAttributeSnapshot}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="clock" className="h-3 w-3" />
                  {dateFormatter.format(new Date(entry.completedAt))}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="inline-flex items-center gap-1 text-caption font-semibold text-accent tabular-nums">
                <Icon name="bolt" className="h-3 w-3" />
                +{xpRewardForCompletion(entry)} XP
              </span>
              {actual && (
                <span className="text-caption text-text-secondary tabular-nums">
                  {actual}
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

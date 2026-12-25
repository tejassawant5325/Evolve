import type { AttributeDef, ProgressionResult } from '../../types'
import { Icon } from '../common/Icon'
import { ProgressBar } from '../common/ProgressBar'
import AnimatedNumber from '../common/AnimatedNumber'

interface AttributeCardProps {
  attribute: AttributeDef
  progression: ProgressionResult
}

export function AttributeCard({ attribute, progression }: AttributeCardProps) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary">
        <Icon name={attribute.icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-small font-medium text-text">
            {attribute.name}
          </p>
          <p className="shrink-0 text-caption font-semibold text-text-secondary tabular-nums">
            Lv {progression.level}
          </p>
        </div>
        <ProgressBar
          variant="attribute"
          value={progression.currentLevelXP}
          max={progression.requiredXPForNextLevel}
          ariaLabel={`${attribute.name} progress to next level`}
          className="mt-1.5"
        />
        <p className="mt-1 text-caption text-text-secondary tabular-nums">
          <AnimatedNumber value={progression.currentLevelXP} /> /{' '}
          {progression.requiredXPForNextLevel.toLocaleString()} XP ·{' '}
          {progression.remainingXP.toLocaleString()} to Lv{' '}
          {progression.nextLevel}
        </p>
      </div>
    </div>
  )
}

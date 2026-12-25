import type { ProgressionResult, RankDef } from '../../types'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { ProgressBar } from '../common/ProgressBar'
import { CharacterViewer } from './CharacterViewer'
import AnimatedNumber from '../common/AnimatedNumber'

interface CharacterCardProps {
  name: string
  progression: ProgressionResult
  rank: RankDef
  xpToday: number
}

export function CharacterCard({
  name,
  progression,
  rank,
  xpToday,
}: CharacterCardProps) {
  return (
    <Card variant="elevated" className="overflow-hidden">
      <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center">
        <CharacterViewer name={name} />

        <div className="flex flex-col justify-center text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-title font-display font-bold text-text">{name}</h2>
            <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-caption font-medium uppercase tracking-wide text-accent">
              Level {progression.level}
            </span>
            <span className="inline-flex items-center rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-caption font-medium uppercase tracking-wide text-text-secondary">
              {rank.name}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-surface px-4 py-3">
              <p className="text-caption text-text-secondary">Total XP</p>
              <p className="mt-0.5 text-heading font-bold text-accent tabular-nums">
                <AnimatedNumber value={progression.totalXP} />
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface px-4 py-3">
              <p className="text-caption text-text-secondary">XP Today</p>
              <p className="mt-0.5 text-heading font-bold text-accent-secondary tabular-nums">
                {xpToday > 0 ? (
                  <>
                    +<AnimatedNumber value={xpToday} />
                  </>
                ) : (
                  '0'
                )}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2 text-small">
              <span className="text-text-secondary">Level {progression.level} progress</span>
              <span className="text-text tabular-nums">
                <span className="font-semibold text-accent">
                  <AnimatedNumber value={progression.currentLevelXP} />
                </span>
                {' / '}
                {progression.requiredXPForNextLevel.toLocaleString()} XP
              </span>
            </div>
            <ProgressBar
              variant="xp"
              value={progression.currentLevelXP}
              max={progression.requiredXPForNextLevel}
              ariaLabel={`${name} level progress`}
              className="mt-1.5"
            />
            <p className="mt-1.5 text-caption text-text-secondary">
              {progression.remainingXP.toLocaleString()} XP remaining to reach
              Level {progression.nextLevel}
            </p>
          </div>

          <div className="mt-5 flex justify-center sm:justify-start">
            <Button variant="secondary" size="md">
              View Character
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

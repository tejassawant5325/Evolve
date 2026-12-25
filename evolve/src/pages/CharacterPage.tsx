import { characterName } from '../data/mockDashboard'
import { CHARACTER_PROGRESSION, RANKS } from '../data/progressionConfig'
import { useQuestStore } from '../store/questStore'
import {
  characterProgression,
  cumulativeXPForLevel,
  nextRankForLevel,
  rankForLevel,
} from '../services/progression'
import { xpEarnedToday } from '../services/xp'
import { Badge } from '../components/common/Badge'
import { Card } from '../components/common/Card'
import { ProgressBar } from '../components/common/ProgressBar'
import { CharacterViewer } from '../components/character/CharacterViewer'

export function CharacterPage() {
  const xpTransactions = useQuestStore((s) => s.xpTransactions)
  const progression = characterProgression(xpTransactions)
  const rank = rankForLevel(progression.level)
  const nextRank = nextRankForLevel(progression.level)
  const xpToday = xpEarnedToday(xpTransactions)

  const nextRankTotalXP = nextRank
    ? cumulativeXPForLevel(CHARACTER_PROGRESSION, nextRank.minLevel)
    : null
  const xpToNextRank =
    nextRankTotalXP !== null
      ? Math.max(0, nextRankTotalXP - progression.totalXP)
      : null

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6">
        <h1 className="text-title font-display font-bold text-text">Character</h1>
        <p className="mt-1.5 text-small text-text-secondary">
          Your adventurer's progression — levels, rank and experience earned
          from completed quests.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Character viewer + identity */}
        <Card variant="elevated" className="overflow-hidden lg:col-span-3">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center">
            <CharacterViewer name={characterName} />
            <div className="text-center sm:text-left">
              <h2 className="text-title font-display font-bold text-text">
                {characterName}
              </h2>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <Badge variant="warning">Level {progression.level}</Badge>
                <Badge variant="default">{rank.name}</Badge>
              </div>
              <p className="mt-3 text-small text-text-secondary">{rank.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-md border border-border bg-surface px-4 py-3">
                  <p className="text-caption text-text-secondary">Total XP</p>
                  <p className="mt-0.5 text-heading font-bold text-accent tabular-nums">
                    {progression.totalXP.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-surface px-4 py-3">
                  <p className="text-caption text-text-secondary">XP Today</p>
                  <p className="mt-0.5 text-heading font-bold text-accent-secondary tabular-nums">
                    {xpToday > 0 ? `+${xpToday}` : '0'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Level progression */}
        <Card className="h-full lg:col-span-2">
          <h2 className="text-heading font-semibold text-text">Level Progress</h2>
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2 text-small">
              <span className="text-text-secondary">
                Level {progression.level} → {progression.nextLevel}
              </span>
              <span className="text-text tabular-nums">
                <span className="font-semibold text-accent">
                  {progression.currentLevelXP.toLocaleString()}
                </span>
                {' / '}
                {progression.requiredXPForNextLevel.toLocaleString()} XP
              </span>
            </div>
            <ProgressBar
              variant="xp"
              value={progression.currentLevelXP}
              max={progression.requiredXPForNextLevel}
              ariaLabel="Character level progress"
              className="mt-2"
            />
            <dl className="mt-4 space-y-2 text-small">
              <div className="flex justify-between">
                <dt className="text-text-secondary">XP remaining</dt>
                <dd className="text-text tabular-nums">
                  {progression.remainingXP.toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Progress</dt>
                <dd className="text-text tabular-nums">
                  {Math.round(progression.progressPercentage)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">XP curve</dt>
                <dd className="text-text tabular-nums">
                  +{CHARACTER_PROGRESSION.xpIncrement} XP per level
                </dd>
              </div>
            </dl>
          </div>
        </Card>
      </div>

      {/* Rank roadmap */}
      <Card className="mt-6">
        <h2 className="text-heading font-semibold text-text">Rank Roadmap</h2>
        <p className="mt-1 text-small text-text-secondary">
          Ranks are earned through character level.
        </p>
        <ol className="mt-4 space-y-3">
          {RANKS.map((r) => {
            const isCurrent = r.id === rank.id
            const isNext = nextRank?.id === r.id
            return (
              <li
                key={r.id}
                className={[
                  'flex items-center gap-4 rounded-md border px-4 py-3',
                  isCurrent
                    ? 'border-accent/40 bg-accent/5'
                    : 'border-border bg-surface',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-small font-bold',
                    isCurrent
                      ? 'border-accent/50 bg-accent/15 text-accent'
                      : 'border-border bg-surface-elevated text-text-secondary',
                  ].join(' ')}
                >
                  {r.minLevel}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-small font-semibold text-text">{r.name}</p>
                    {isCurrent && <Badge variant="achievement">Current</Badge>}
                    {isNext && <Badge variant="warning">Next</Badge>}
                  </div>
                  <p className="mt-0.5 text-caption text-text-secondary">
                    {r.description}
                  </p>
                </div>
                <p className="shrink-0 text-caption text-text-secondary tabular-nums">
                  Lv {r.minLevel}+
                  {isNext && xpToNextRank !== null && (
                    <span className="block text-accent">
                      {xpToNextRank.toLocaleString()} XP to go
                    </span>
                  )}
                </p>
              </li>
            )
          })}
        </ol>
        {nextRank === null && (
          <p className="mt-4 text-small font-medium text-accent">
            Highest rank achieved — legendary status.
          </p>
        )}
        <p className="mt-2 text-caption text-text-secondary tabular-nums">
          {nextRankTotalXP !== null &&
            `Next rank (${nextRank?.name}) requires ${nextRankTotalXP.toLocaleString()} total XP.`}
        </p>
      </Card>
    </div>
  )
}

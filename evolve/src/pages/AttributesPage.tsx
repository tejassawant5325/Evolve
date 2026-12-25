import { attributes } from '../data/attributes'
import { useQuestStore } from '../store/questStore'
import { attributeProgression } from '../services/progression'
import { Card } from '../components/common/Card'
import { Icon } from '../components/common/Icon'
import { ProgressBar } from '../components/common/ProgressBar'

export function AttributesPage() {
  const xpTransactions = useQuestStore((s) => s.xpTransactions)

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6">
        <h1 className="text-title font-display font-bold text-text">Attributes</h1>
        <p className="mt-1.5 max-w-xl text-small text-text-secondary">
          Five pillars of growth. Each attribute levels independently from the
          XP earned by quests that train it.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {attributes.map((attribute) => {
          const progression = attributeProgression(xpTransactions, attribute.id)
          return (
            <Card key={attribute.id}>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary">
                  <Icon name={attribute.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-heading font-semibold text-text">
                      {attribute.name}
                    </h2>
                    <span className="shrink-0 rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-caption font-semibold text-text-secondary tabular-nums">
                      Lv {progression.level}
                    </span>
                  </div>
                  <p className="mt-1 text-small text-text-secondary">
                    {attribute.description}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2 text-small">
                  <span className="text-text-secondary">
                    {progression.currentLevelXP.toLocaleString()} /{' '}
                    {progression.requiredXPForNextLevel.toLocaleString()} XP
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    {progression.remainingXP.toLocaleString()} to Lv{' '}
                    {progression.nextLevel}
                  </span>
                </div>
                <ProgressBar
                  variant="attribute"
                  value={progression.currentLevelXP}
                  max={progression.requiredXPForNextLevel}
                  ariaLabel={`${attribute.name} level progress`}
                  className="mt-2"
                />
                <p className="mt-2 text-caption text-text-secondary tabular-nums">
                  Total attribute XP: {progression.totalXP.toLocaleString()}
                </p>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

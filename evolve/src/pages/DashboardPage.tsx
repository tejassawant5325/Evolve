import { useMemo } from 'react'
import { characterName } from '../data/mockDashboard'
import { attributes } from '../data/attributes'
import { useQuestCompletion } from '../hooks/useQuestCompletion'
import { useQuestStore } from '../store/questStore'
import {
  attributeProgression,
  characterProgression,
  rankForLevel,
} from '../services/progression'
import { xpEarnedToday } from '../services/xp'
import { CompletionLogDialog } from '../components/quests/CompletionLogDialog'
import { ActivityFeed } from '../components/activity/ActivityFeed'
import { XPTransactionHistory } from '../components/progression/XPTransactionHistory'
import { CharacterCard } from '../components/character/CharacterCard'
import { AttributeCard } from '../components/progression/AttributeCard'
import { QuestCard } from '../components/quests/QuestCard'
import { Badge } from '../components/common/Badge'
import { Card } from '../components/common/Card'
import { Icon } from '../components/common/Icon'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

export function DashboardPage() {
  const { quests, completions, isCompleted, requestToggle, loggingQuest, closeLogging, confirmLog } =
    useQuestCompletion()
  const xpTransactions = useQuestStore((s) => s.xpTransactions)
  const progression = characterProgression(xpTransactions)
  const rank = rankForLevel(progression.level)

  const dailyQuests = useMemo(
    () => quests.filter((q) => q.status === 'active' && q.questType === 'daily'),
    [quests],
  )

  const completedCount = dailyQuests.filter((q) => isCompleted(q)).length

  return (
    <>
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-title font-display font-bold text-text">
            Welcome back, Adventurer.
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-small text-text-secondary">
            <Icon name="clock" className="h-4 w-4 text-accent" />
            {dateFormatter.format(new Date())}
            <span aria-hidden="true">·</span>
            {completedCount}/{dailyQuests.length} quests complete
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={
              dailyQuests.length > 0 && completedCount === dailyQuests.length
                ? 'success'
                : 'warning'
            }
          >
            {dailyQuests.length === 0
              ? 'No daily quests'
              : completedCount === dailyQuests.length
                ? 'All quests done'
                : 'Quest day in progress'}
          </Badge>
          {/* Profile placeholder */}
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-surface-elevated text-accent"
            role="img"
            aria-label="Profile placeholder"
          >
            <Icon name="user" className="h-5 w-5" />
          </span>
        </div>
      </header>

      {/* Dashboard grid.
          DOM order (mobile stacking): character → quests → attributes → activity.
          Desktop placement: top row character + attributes, bottom row quests + activity. */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section
          aria-labelledby="character-heading"
          className="lg:col-span-3 lg:row-start-1"
        >
          <h2 id="character-heading" className="sr-only">
            Character overview
          </h2>
          <CharacterCard
            name={characterName}
            progression={progression}
            rank={rank}
            xpToday={xpEarnedToday(xpTransactions)}
          />
        </section>

        <section
          aria-labelledby="quests-heading"
          className="lg:col-span-3 lg:row-start-2"
        >
          <Card className="h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="quests-heading"
                className="text-heading font-semibold text-text"
              >
                Today's Quests
              </h2>
              <Badge
                variant={
                  dailyQuests.length > 0 && completedCount === dailyQuests.length
                    ? 'success'
                    : 'default'
                }
              >
                {dailyQuests.length === 0
                  ? 'None active'
                  : completedCount === dailyQuests.length
                    ? 'All complete'
                    : `${dailyQuests.length - completedCount} remaining`}
              </Badge>
            </div>
            {dailyQuests.length > 0 ? (
              <ul className="space-y-3">
                {dailyQuests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    completed={isCompleted(quest)}
                    onToggle={requestToggle}
                  />
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-small text-text-secondary">
                No active daily quests — create one in the Quest Journal.
              </p>
            )}
          </Card>
        </section>

        <section
          aria-labelledby="attributes-heading"
          className="lg:col-span-2 lg:col-start-4 lg:row-start-1"
        >
          <Card className="h-full">
            <h2
              id="attributes-heading"
              className="mb-2 text-heading font-semibold text-text"
            >
              Attributes
            </h2>
            <div className="divide-y divide-border">
              {attributes.map((attribute) => (
                <AttributeCard
                  key={attribute.id}
                  attribute={attribute}
                  progression={attributeProgression(xpTransactions, attribute.id)}
                />
              ))}
            </div>
          </Card>
        </section>

        <section
          aria-labelledby="activity-heading"
          className="lg:col-span-2 lg:col-start-4 lg:row-start-2"
        >
          <Card className="h-full">
            <h2
              id="activity-heading"
              className="mb-2 text-heading font-semibold text-text"
            >
              Recent Activity
            </h2>
            <ActivityFeed completions={completions} />
          </Card>
        </section>

        <section aria-labelledby="xp-history-heading" className="lg:col-span-2 lg:col-start-4 lg:row-start-3">
          <Card className="h-full">
            <h2
              id="xp-history-heading"
              className="mb-2 text-heading font-semibold text-text"
            >
              XP History
            </h2>
            <XPTransactionHistory transactions={xpTransactions} />
          </Card>
        </section>
      </div>

      {loggingQuest && (
        <CompletionLogDialog
          quest={loggingQuest}
          onClose={closeLogging}
          onConfirm={confirmLog}
        />
      )}
    </>
  )
}

import { useMemo, useState } from 'react'
import type { QuestDefinition, QuestType } from '../types'
import { useQuestStore } from '../store/questStore'
import type { QuestDraft } from '../store/questStore'
import { useQuestCompletion } from '../hooks/useQuestCompletion'
import { CompletionLogDialog } from '../components/quests/CompletionLogDialog'
import { QUEST_TYPE_LABELS, questXpReward } from '../data/questUtils'
import { QuestFormModal } from '../components/quests/QuestFormModal'
import { QuestJournalCard } from '../components/quests/QuestJournalCard'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Icon } from '../components/common/Icon'

type QuestView = 'active' | 'archived'
type TypeFilter = 'all' | QuestType

const TYPE_FILTERS: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'milestone', label: 'Milestone' },
]

const filterButtonClass = (active: boolean) =>
  [
    'rounded-md px-3 py-1.5 text-small font-medium transition-colors duration-(--duration-fast)',
    active
      ? 'bg-accent/15 text-accent'
      : 'text-text-secondary hover:bg-surface-elevated hover:text-text',
  ].join(' ')

export function QuestJournalPage() {
  const quests = useQuestStore((s) => s.quests)
  const addQuest = useQuestStore((s) => s.addQuest)
  const updateQuest = useQuestStore((s) => s.updateQuest)
  const setQuestStatus = useQuestStore((s) => s.setQuestStatus)
  const { isCompleted, requestToggle, loggingQuest, closeLogging, confirmLog } =
    useQuestCompletion()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [view, setView] = useState<QuestView>('active')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingQuest, setEditingQuest] = useState<QuestDefinition | null>(null)

  const filteredQuests = useMemo(() => {
    const term = search.trim().toLowerCase()
    return quests.filter((quest) => {
      if (quest.status !== view) return false
      if (typeFilter !== 'all' && quest.questType !== typeFilter) return false
      if (term && !quest.title.toLowerCase().includes(term)) return false
      return true
    })
  }, [quests, search, typeFilter, view])

  const summary = useMemo(() => {
    const active = quests.filter((q) => q.status === 'active')
    return {
      activeCount: active.length,
      archivedCount: quests.length - active.length,
      totalXp: active.reduce((sum, q) => sum + questXpReward(q), 0),
    }
  }, [quests])

  const openCreate = () => {
    setEditingQuest(null)
    setModalOpen(true)
  }

  const openEdit = (quest: QuestDefinition) => {
    setEditingQuest(quest)
    setModalOpen(true)
  }

  const handleSubmit = (draft: QuestDraft) => {
    if (editingQuest) {
      updateQuest(editingQuest.id, draft)
    } else {
      addQuest(draft)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-title font-display font-bold text-text">
            Quest Journal
          </h1>
          <p className="mt-1.5 max-w-xl text-small text-text-secondary">
            Create and manage the quests that shape your adventure. Daily
            quests recur each day, weekly quests run on a weekly cycle, and
            milestones are one-time achievements.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Icon name="plus" className="h-4 w-4" />
          Create Quest
        </Button>
      </header>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <Card className="!p-4 text-center">
          <p className="text-heading font-bold text-accent tabular-nums">
            {summary.activeCount}
          </p>
          <p className="mt-0.5 text-caption text-text-secondary">Active Quests</p>
        </Card>
        <Card className="!p-4 text-center">
          <p className="text-heading font-bold text-accent-secondary tabular-nums">
            {summary.archivedCount}
          </p>
          <p className="mt-0.5 text-caption text-text-secondary">Archived</p>
        </Card>
        <Card className="!p-4 text-center">
          <p className="text-heading font-bold text-text tabular-nums">
            {summary.totalXp}
          </p>
          <p className="mt-0.5 text-caption text-text-secondary">Available XP</p>
        </Card>
      </div>

      {/* Toolbar: search + view toggle */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quests…"
            aria-label="Search quests"
            className="w-full rounded-md border border-border bg-surface py-2 pl-9 pr-3 text-small text-text placeholder:text-text-secondary/60 transition-colors duration-(--duration-fast) focus:border-accent/60 focus:outline-none"
          />
        </div>
        <div
          className="flex rounded-md border border-border bg-surface p-1"
          role="group"
          aria-label="Quest view"
        >
          {(['active', 'archived'] as QuestView[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={[
                'rounded px-3 py-1.5 text-small font-medium capitalize transition-colors duration-(--duration-fast)',
                view === v
                  ? 'bg-accent/15 text-accent'
                  : 'text-text-secondary hover:text-text',
              ].join(' ')}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Type filters */}
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by quest type">
        {TYPE_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => setTypeFilter(filter.id)}
            aria-pressed={typeFilter === filter.id}
            className={filterButtonClass(typeFilter === filter.id)}
          >
            {filter.id === 'all' ? filter.label : QUEST_TYPE_LABELS[filter.id]}
          </button>
        ))}
      </div>

      {/* Quest list */}
      {filteredQuests.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredQuests.map((quest) => (
            <li key={quest.id}>
              <QuestJournalCard
                quest={quest}
                completed={isCompleted(quest)}
                onToggleCompletion={requestToggle}
                onEdit={openEdit}
                onArchive={(id) => setQuestStatus(id, 'archived')}
                onRestore={(id) => setQuestStatus(id, 'active')}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary">
              <Icon name="journal" className="h-6 w-6" />
            </span>
            <p className="text-heading font-semibold text-text">
              {quests.length === 0
                ? 'No quests yet'
                : search || typeFilter !== 'all'
                  ? 'No quests match your filters'
                  : `No ${view} quests`}
            </p>
            <p className="max-w-sm text-small text-text-secondary">
              {quests.length === 0
                ? 'Create your first quest to begin your journey.'
                : 'Try adjusting your search or filters.'}
            </p>
            {quests.length === 0 && (
              <Button variant="primary" size="sm" onClick={openCreate} className="mt-2">
                <Icon name="plus" className="h-4 w-4" />
                Create Quest
              </Button>
            )}
          </div>
        </Card>
      )}

      {modalOpen && (
        <QuestFormModal
          quest={editingQuest}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />
      )}

      {loggingQuest && (
        <CompletionLogDialog
          quest={loggingQuest}
          onClose={closeLogging}
          onConfirm={confirmLog}
        />
      )}
    </div>
  )
}

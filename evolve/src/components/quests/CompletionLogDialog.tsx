import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { QuestDefinition } from '../../types'
import { formatQuestTarget } from '../../data/questUtils'
import { actualInBaseUnit, targetInBaseUnit } from '../../services/completions'
import { Button } from '../common/Button'
import { Icon } from '../common/Icon'

interface CompletionLogDialogProps {
  quest: QuestDefinition
  onClose: () => void
  /** Called with the raw entered value and unit (duration quests only). */
  onConfirm: (value: number, unit?: string) => void
}

const inputClass =
  'w-full rounded-md border border-border bg-surface px-3 py-2 text-small text-text placeholder:text-text-secondary/60 transition-colors duration-(--duration-fast) focus:border-accent/60 focus:outline-none'

export function CompletionLogDialog({
  quest,
  onClose,
  onConfirm,
}: CompletionLogDialogProps) {
  const isDuration = quest.completionMethod === 'duration'
  const [value, setValue] = useState('')
  const [unit, setUnit] = useState(
    isDuration && quest.targetUnit === 'hours' ? 'hours' : 'minutes',
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const target = targetInBaseUnit(quest) ?? 0

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const num = Number(value)
    if (!value || !Number.isFinite(num) || num <= 0) {
      setError('Enter a positive value.')
      return
    }
    const actual = actualInBaseUnit(quest, num, unit)
    if (actual < target) {
      setError(
        isDuration
          ? `Target not reached — ${formatQuestTarget(quest)} required.`
          : `Target not reached — ${target} ${quest.targetUnit ?? ''} required.`.trim(),
      )
      return
    }
    onConfirm(num, isDuration ? unit : undefined)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-log-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md rounded-t-xl border border-border bg-surface-elevated p-6 shadow-elevated sm:rounded-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="completion-log-title"
              className="text-heading font-semibold text-text"
            >
              Log Completion
            </h2>
            <p className="mt-1 text-small text-text-secondary">
              {quest.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface hover:text-text"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 rounded-md border border-border bg-surface px-3 py-2 text-small text-text-secondary">
          Target:{' '}
          <span className="font-medium text-text">
            {formatQuestTarget(quest)}
          </span>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="flex gap-3">
            <div className="w-28 shrink-0">
              <label htmlFor="actual-value" className="sr-only">
                {isDuration ? 'Duration' : 'Quantity'}
              </label>
              <input
                id="actual-value"
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setError(null)
                }}
                placeholder="0"
                autoFocus
                aria-invalid={!!error}
                aria-describedby={error ? 'actual-value-error' : undefined}
                className={inputClass}
              />
            </div>
            {isDuration ? (
              <div className="flex-1">
                <label htmlFor="actual-unit" className="sr-only">
                  Unit
                </label>
                <select
                  id="actual-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className={inputClass}
                >
                  <option value="minutes">Minutes</option>
                  <option value="hours">Hours</option>
                </select>
              </div>
            ) : (
              <div className="flex flex-1 items-center rounded-md border border-border bg-surface px-3 py-2 text-small text-text-secondary">
                {quest.targetUnit ?? 'units'}
              </div>
            )}
          </div>

          {error && (
            <p
              id="actual-value-error"
              className="mt-2 text-caption text-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Mark Complete
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  AttributeId,
  CompletionMethod,
  Difficulty,
  QuestDefinition,
  QuestType,
} from '../../types'
import { attributes } from '../../data/attributes'
import { xpForDifficulty } from '../../data/xpRewards'
import type { QuestDraft } from '../../store/questStore'
import { Button } from '../common/Button'
import { Icon } from '../common/Icon'

interface QuestFormModalProps {
  /** When provided, the form edits this quest; otherwise it creates a new one. */
  quest?: QuestDefinition | null
  onClose: () => void
  onSubmit: (draft: QuestDraft) => void
}

interface FormErrors {
  title?: string
  targetValue?: string
  targetUnit?: string
}

const inputClass =
  'w-full rounded-md border border-border bg-surface px-3 py-2 text-small text-text placeholder:text-text-secondary/60 transition-colors duration-(--duration-fast) focus:border-accent/60 focus:outline-none'

const labelClass = 'mb-1.5 block text-caption font-medium uppercase tracking-wider text-text-secondary'

const QUEST_TYPES: QuestType[] = ['daily', 'weekly', 'milestone']
const COMPLETION_METHODS: CompletionMethod[] = ['simple', 'duration', 'quantity']
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'challenging', 'epic']

const emptyForm: QuestDraft = {
  title: '',
  description: '',
  primaryAttribute: 'strength',
  questType: 'daily',
  completionMethod: 'simple',
  difficulty: 'normal',
}

function toDraft(quest: QuestDefinition): QuestDraft {
  return {
    title: quest.title,
    description: quest.description ?? '',
    primaryAttribute: quest.primaryAttribute,
    questType: quest.questType,
    completionMethod: quest.completionMethod,
    difficulty: quest.difficulty,
    targetValue: quest.targetValue,
    targetUnit: quest.targetUnit,
  }
}

export function QuestFormModal({ quest, onClose, onSubmit }: QuestFormModalProps) {
  const [form, setForm] = useState<QuestDraft>(() =>
    quest ? toDraft(quest) : emptyForm,
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const set = <K extends keyof QuestDraft>(key: K, value: QuestDraft[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key === 'title' ? 'title' : key]: undefined }))
  }

  const needsTarget = form.completionMethod !== 'simple'
  const xpPreview = xpForDifficulty(form.difficulty)

  const validate = (): boolean => {
    const next: FormErrors = {}
    if (form.title.trim().length < 3) {
      next.title = 'Title must be at least 3 characters.'
    }
    if (needsTarget) {
      const value = Number(form.targetValue)
      if (!form.targetValue || !Number.isFinite(value) || value <= 0) {
        next.targetValue = 'Enter a positive target value.'
      }
      if (form.completionMethod === 'duration' && !form.targetUnit) {
        next.targetUnit = 'Select a time unit.'
      }
      if (
        form.completionMethod === 'quantity' &&
        !(form.targetUnit ?? '').trim()
      ) {
        next.targetUnit = 'Enter a unit (e.g. pages, sessions).'
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      ...form,
      title: form.title.trim(),
      targetValue: needsTarget ? Number(form.targetValue) : undefined,
      targetUnit: needsTarget ? form.targetUnit?.trim() : undefined,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-form-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative flex max-h-[90svh] w-full max-w-lg flex-col overflow-hidden rounded-t-xl border border-border bg-surface-elevated shadow-elevated sm:rounded-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 id="quest-form-title" className="text-heading font-semibold text-text">
            {quest ? 'Edit Quest' : 'Create Quest'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-9 w-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface hover:text-text"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="quest-title" className={labelClass}>
                Title
              </label>
              <input
                id="quest-title"
                type="text"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                placeholder="e.g. Read 20 pages before bed"
                autoFocus
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'quest-title-error' : undefined}
                className={inputClass}
              />
              {errors.title && (
                <p id="quest-title-error" className="mt-1 text-caption text-error">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="quest-description" className={labelClass}>
                Description <span className="normal-case text-text-secondary/60">(optional)</span>
              </label>
              <textarea
                id="quest-description"
                value={form.description ?? ''}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Add details or motivation…"
                rows={2}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quest-attribute" className={labelClass}>
                  Primary Attribute
                </label>
                <select
                  id="quest-attribute"
                  value={form.primaryAttribute}
                  onChange={(e) => set('primaryAttribute', e.target.value as AttributeId)}
                  className={inputClass}
                >
                  {attributes.map((attr) => (
                    <option key={attr.id} value={attr.id}>
                      {attr.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quest-type" className={labelClass}>
                  Quest Type
                </label>
                <select
                  id="quest-type"
                  value={form.questType}
                  onChange={(e) => set('questType', e.target.value as QuestType)}
                  className={inputClass}
                >
                  {QUEST_TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quest-method" className={labelClass}>
                  Completion Method
                </label>
                <select
                  id="quest-method"
                  value={form.completionMethod}
                  onChange={(e) => {
                    const method = e.target.value as CompletionMethod
                    setForm((prev) => ({
                      ...prev,
                      completionMethod: method,
                      targetValue: method === 'simple' ? undefined : prev.targetValue,
                      targetUnit: method === 'simple' ? undefined : prev.targetUnit,
                    }))
                    setErrors({})
                  }}
                  className={inputClass}
                >
                  {COMPLETION_METHODS.map((m) => (
                    <option key={m} value={m} className="capitalize">
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quest-difficulty" className={labelClass}>
                  Difficulty
                </label>
                <select
                  id="quest-difficulty"
                  value={form.difficulty}
                  onChange={(e) => set('difficulty', e.target.value as Difficulty)}
                  className={inputClass}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d} className="capitalize">
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {needsTarget && (
              <div>
                <span className={labelClass}>Target</span>
                <div className="flex gap-3">
                  <div className="w-28 shrink-0">
                    <label htmlFor="quest-target-value" className="sr-only">
                      Target value
                    </label>
                    <input
                      id="quest-target-value"
                      type="number"
                      min={1}
                      step={form.completionMethod === 'quantity' ? 1 : 'any'}
                      inputMode="decimal"
                      value={form.targetValue ?? ''}
                      onChange={(e) =>
                        set('targetValue', e.target.value === '' ? undefined : Number(e.target.value))
                      }
                      placeholder="Amount"
                      aria-invalid={!!errors.targetValue}
                      aria-describedby={errors.targetValue ? 'quest-target-value-error' : undefined}
                      className={inputClass}
                    />
                  </div>
                  {form.completionMethod === 'duration' ? (
                    <div className="flex-1">
                      <label htmlFor="quest-target-unit" className="sr-only">
                        Time unit
                      </label>
                      <select
                        id="quest-target-unit"
                        value={form.targetUnit ?? ''}
                        onChange={(e) => set('targetUnit', e.target.value)}
                        aria-invalid={!!errors.targetUnit}
                        aria-describedby={errors.targetUnit ? 'quest-target-unit-error' : undefined}
                        className={inputClass}
                      >
                        <option value="">Unit…</option>
                        <option value="minutes">Minutes</option>
                        <option value="hours">Hours</option>
                      </select>
                    </div>
                  ) : (
                    <div className="flex-1">
                      <label htmlFor="quest-target-unit" className="sr-only">
                        Unit
                      </label>
                      <input
                        id="quest-target-unit"
                        type="text"
                        value={form.targetUnit ?? ''}
                        onChange={(e) => set('targetUnit', e.target.value)}
                        placeholder="Unit (e.g. pages, sessions)"
                        aria-invalid={!!errors.targetUnit}
                        aria-describedby={errors.targetUnit ? 'quest-target-unit-error' : undefined}
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
                {(errors.targetValue || errors.targetUnit) && (
                  <div className="mt-1 space-y-0.5">
                    {errors.targetValue && (
                      <p id="quest-target-value-error" className="text-caption text-error">
                        {errors.targetValue}
                      </p>
                    )}
                    {errors.targetUnit && (
                      <p id="quest-target-unit-error" className="text-caption text-error">
                        {errors.targetUnit}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Read-only XP preview */}
            <div className="flex items-center justify-between rounded-md border border-accent/25 bg-accent/5 px-4 py-3">
              <span className="text-small text-text-secondary">XP Reward</span>
              <span className="inline-flex items-center gap-1.5 text-small font-semibold text-accent tabular-nums">
                <Icon name="bolt" className="h-4 w-4" />
                {xpPreview} XP
              </span>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {quest ? 'Save Changes' : 'Create Quest'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

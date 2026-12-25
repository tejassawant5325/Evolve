import type { QuestType } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date key, e.g. '2026-12-25'. */
export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Local date key of the Monday starting the week containing `date`. */
export function weekKeyFor(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return localDateKey(monday)
}

/**
 * Returns the recurrence bucket key for a quest type at a given local
 * date. Weekly quests use Monday as the first day of the week.
 */
export function periodKeyFor(questType: QuestType, date: Date = new Date()): string {
  if (questType === 'milestone') return 'once'
  if (questType === 'daily') return localDateKey(date)
  return weekKeyFor(date)
}

import { describe, expect, it } from 'vitest'
import { localDateKey, periodKeyFor } from './periods'

describe('localDateKey', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(localDateKey(new Date(2026, 11, 25))).toBe('2026-12-25')
    expect(localDateKey(new Date(2026, 0, 4))).toBe('2026-01-04')
  })
})

describe('periodKeyFor', () => {
  it('returns the local date for daily quests', () => {
    expect(periodKeyFor('daily', new Date(2026, 11, 25))).toBe('2026-12-25')
  })

  it('uses Monday as the start of the week for weekly quests', () => {
    const monday = new Date(2026, 11, 21) // Monday
    const friday = new Date(2026, 11, 25) // Friday, same week
    const sunday = new Date(2026, 11, 27) // Sunday, same week
    const nextMonday = new Date(2026, 11, 28) // next week

    expect(periodKeyFor('weekly', monday)).toBe('2026-12-21')
    expect(periodKeyFor('weekly', friday)).toBe('2026-12-21')
    expect(periodKeyFor('weekly', sunday)).toBe('2026-12-21')
    expect(periodKeyFor('weekly', nextMonday)).toBe('2026-12-28')
  })

  it('handles year boundaries for weekly quests', () => {
    // Thursday 2026-01-01 belongs to the week starting Mon 2025-12-29
    expect(periodKeyFor('weekly', new Date(2026, 0, 1))).toBe('2025-12-29')
    expect(periodKeyFor('weekly', new Date(2026, 0, 4))).toBe('2025-12-29')
    expect(periodKeyFor('weekly', new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('returns a constant key for milestone quests', () => {
    expect(periodKeyFor('milestone', new Date(2026, 11, 25))).toBe('once')
    expect(periodKeyFor('milestone', new Date(2030, 5, 1))).toBe('once')
  })
})

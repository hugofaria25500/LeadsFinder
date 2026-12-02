import { describe, expect, it } from 'vitest'
import { formatDate, isOverdue, todayIso } from './format'

describe('format helpers', () => {
  it('formats date-only strings without timezone shifts', () => {
    expect(formatDate('2026-12-20')).toBe('20/12/2026')
    expect(formatDate(null)).toBe('')
  })

  it('detects overdue follow-ups', () => {
    expect(isOverdue('2000-01-01')).toBe(true)
    expect(isOverdue('2999-01-01')).toBe(false)
    expect(isOverdue(null)).toBe(false)
    expect(isOverdue(todayIso())).toBe(false) // due today is not overdue yet
  })
})

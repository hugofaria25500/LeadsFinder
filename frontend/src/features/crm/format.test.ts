import { describe, expect, it } from 'vitest'
import { formatDate, initials, isOverdue, shortUrl, todayIso } from './format'
import { describeNote } from './types'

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

describe('lead display helpers', () => {
  it('shortens urls for the table', () => {
    expect(shortUrl('https://www.clinica.pt/')).toBe('clinica.pt')
    expect(shortUrl('http://x.pt/a')).toBe('x.pt/a')
  })

  it('builds avatar initials', () => {
    expect(initials('Clínica do Sol')).toBe('CD')
    expect(initials('Sol')).toBe('SO')
    expect(initials('  ')).toBe('?')
  })

  it('makes the automatic status note readable', () => {
    expect(describeNote('Status: NEW → MEETING')).toBe('Estado: Novo → Reunião marcada')
    expect(describeNote('my own note')).toBe('my own note')
  })
})

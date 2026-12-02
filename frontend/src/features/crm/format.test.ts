import { describe, expect, it } from 'vitest'
import { formatDate, formatPhone, initials, isOverdue, shortUrl, todayIso } from './format'
import { avatarColor, describeNote } from './types'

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

  it('groups phone numbers in threes', () => {
    expect(formatPhone('214046565')).toBe('214 046 565')
    expect(formatPhone('21 404 6565')).toBe('214 046 565')
    expect(formatPhone('+351214046565')).toBe('+351 214 046 565')
    expect(formatPhone('')).toBe('')
    expect(formatPhone('912345678 ext. 2')).toBe('912345678 ext. 2') // letters: left as typed
  })

  it('gives each company a stable avatar colour, varying between names', () => {
    expect(avatarColor('Clínica Sol')).toBe(avatarColor('Clínica Sol'))
    const colours = new Set(['Sol', 'Lua', 'Dental Care', 'Oral Porto', 'Vita', 'Sorriso', 'Parque', 'Mar'].map(avatarColor))
    expect(colours.size).toBeGreaterThan(2)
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

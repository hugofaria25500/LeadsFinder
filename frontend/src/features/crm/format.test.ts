import { describe, expect, it } from 'vitest'
import { formatDate, formatEuro, formatPhone, parseEuros, initials, isOverdue, shortUrl, todayIso } from './format'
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
    expect(describeNote('Status: NEW → DECISION_MAKER')).toBe('Estado: Novo → Decisor contactado')
    expect(describeNote('my own note')).toBe('my own note')
  })
})

describe('money helpers', () => {
  it('parses what people type', () => {
    expect(parseEuros('1500')).toBe(1500)
    expect(parseEuros('1 500,50')).toBe(1500.5)
    expect(parseEuros('1500.5')).toBe(1500.5)
    expect(parseEuros('  ')).toBeNull()
    expect(parseEuros('abc')).toBeNaN()
    expect(parseEuros('-5')).toBeNaN()
    expect(parseEuros('1,234')).toBeNaN() // 3 decimals
  })
  it('formats euros the Portuguese way', () => {
    expect(formatEuro(1500.5).replace(/\s/g, ' ')).toMatch(/^1\s?500,50 €$/)
    expect(formatEuro(null)).toBe('–')
  })
})

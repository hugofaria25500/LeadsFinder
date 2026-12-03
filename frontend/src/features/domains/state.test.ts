import { describe, expect, it } from 'vitest'
import { addYears, cleanDomain, daysLabel, domainState } from './state'

describe('domain helpers', () => {
  it('classifies the days left', () => {
    expect(domainState(-1)).toBe('EXPIRED')
    expect(domainState(0)).toBe('SOON')
    expect(domainState(30)).toBe('SOON')
    expect(domainState(31)).toBe('OK')
  })
  it('words the deadline', () => {
    expect(daysLabel(12)).toBe('Expira em 12 dias')
    expect(daysLabel(1)).toBe('Expira em 1 dia')
    expect(daysLabel(0)).toBe('Expira hoje')
    expect(daysLabel(-3)).toBe('Expirou há 3 dias')
  })
  it('adds years, even across a leap day', () => {
    expect(addYears('2026-12-03', 1)).toBe('2027-12-03')
    expect(addYears('2028-02-29', 1)).toBe('2029-02-28')
  })
  it('cleans what people paste', () => {
    expect(cleanDomain(' https://www.ClinicaSol.pt/contactos?x=1 ')).toBe('clinicasol.pt')
    expect(cleanDomain('exemplo.com')).toBe('exemplo.com')
  })
})

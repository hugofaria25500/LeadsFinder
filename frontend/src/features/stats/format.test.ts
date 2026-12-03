import { describe, expect, it } from 'vitest'
import { average, barPercent, monthLabel, percent } from './format'

describe('stats formatting', () => {
  it('formats months, percentages and averages', () => {
    expect(monthLabel('2026-12')).toBe('dez')
    expect(monthLabel('2026-01')).toBe('jan')
    expect(percent(33.333)).toBe('33%')
    expect(percent(null)).toBe('–')
    expect(average(6.5)).toBe('6,5/10')
    expect(average(null)).toBe('–')
  })
  it('sizes bars', () => {
    expect(barPercent(0, 10)).toBe(0)
    expect(barPercent(10, 10)).toBe(100)
    expect(barPercent(1, 100)).toBe(4) // tiny values stay visible
    expect(barPercent(5, 0)).toBe(0)
  })
})

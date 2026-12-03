import { describe, expect, it } from 'vitest'
import { filterInspirations, isSafeLink, type Inspiration } from './types'

const make = (id: number, title: string, notes: string | null = null): Inspiration =>
  ({ id, categoryId: 1, title, url: `https://site${id}.com`, notes, image: null, createdAt: '2026-01-01T00:00:00Z' })

const items = [make(1, 'Padaria'), make(2, 'Clínica', 'hero grande'), make(3, 'Bar')]

describe('inspiration helpers', () => {
  it('filters by title, address and notes', () => {
    expect(filterInspirations(items, 'HERO').map((i) => i.id)).toEqual([2])
    expect(filterInspirations(items, 'bar').map((i) => i.id)).toEqual([3])
    expect(filterInspirations(items, 'site1').map((i) => i.id)).toEqual([1])
    expect(filterInspirations(items, '')).toHaveLength(3)
  })
  it('only links http(s)', () => {
    expect(isSafeLink('https://a.com')).toBe(true)
    expect(isSafeLink('javascript:alert(1)')).toBe(false)
  })
})

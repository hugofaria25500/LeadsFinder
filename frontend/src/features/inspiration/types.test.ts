import { describe, expect, it } from 'vitest'
import { allTags, filterInspirations, isSafeLink, type Inspiration } from './types'

const make = (id: number, title: string, tags: string[], notes: string | null = null): Inspiration =>
  ({ id, categoryId: 1, title, url: `https://site${id}.com`, tags, notes, image: null, createdAt: '2026-01-01T00:00:00Z' })

const items = [make(1, 'Padaria', ['restaurante', 'minimalista']), make(2, 'Clínica', ['saude', 'minimalista'], 'hero grande'), make(3, 'Bar', ['restaurante'])]

describe('inspiration helpers', () => {
  it('counts tags, most used first', () => {
    expect(allTags(items).map((t) => `${t.tag}:${t.count}`)).toEqual(['minimalista:2', 'restaurante:2', 'saude:1'])
  })
  it('filters by tag and text', () => {
    expect(filterInspirations(items, '', 'restaurante').map((i) => i.id)).toEqual([1, 3])
    expect(filterInspirations(items, 'HERO', '').map((i) => i.id)).toEqual([2])
    expect(filterInspirations(items, 'bar', 'restaurante').map((i) => i.id)).toEqual([3])
    expect(filterInspirations(items, '', '')).toHaveLength(3)
  })
  it('only links http(s)', () => {
    expect(isSafeLink('https://a.com')).toBe(true)
    expect(isSafeLink('javascript:alert(1)')).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import { ROUTES, categoryIdFromSlug, slugify } from './routes'

describe('routes', () => {
  it('turns names into clean slugs', () => {
    expect(slugify('Clínicas Dentárias')).toBe('clinicas-dentarias')
    expect(slugify('  Bar & Café!! ')).toBe('bar-cafe')
    expect(slugify('???')).toBe('categoria')
  })

  it('builds the address with the id last and reads it back', () => {
    const path = ROUTES.category({ id: 12, name: 'Restaurantes' })
    expect(path).toBe('/categorias/restaurantes-12')
    expect(categoryIdFromSlug('restaurantes-12')).toBe(12)
    expect(categoryIdFromSlug('3')).toBe(3)
    expect(categoryIdFromSlug('sem-id')).toBeNaN()
  })
})

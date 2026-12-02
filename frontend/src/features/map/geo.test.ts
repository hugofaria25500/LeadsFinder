import { describe, expect, it } from 'vitest'
import { distanceKm } from './geo'

describe('distanceKm', () => {
  it('is zero for the same point', () => {
    const p = { latitude: 41.15, longitude: -8.61 }
    expect(distanceKm(p, p)).toBe(0)
  })

  it('matches a known distance (Porto to Lisbon is about 274 km)', () => {
    const porto = { latitude: 41.1579, longitude: -8.6291 }
    const lisbon = { latitude: 38.7223, longitude: -9.1393 }
    expect(distanceKm(porto, lisbon)).toBeGreaterThan(268)
    expect(distanceKm(porto, lisbon)).toBeLessThan(280)
  })
})

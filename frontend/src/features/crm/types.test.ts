import { describe, expect, it } from 'vitest'
import { potentialStyle } from './types'

describe('potentialStyle', () => {
  it('gives every value from 0 to 10 its own colour', () => {
    const styles = Array.from({ length: 11 }, (_, n) => potentialStyle(n))
    expect(new Set(styles).size).toBe(11)
  })
  it('goes from red (low) to green (high) and clamps out-of-range values', () => {
    expect(potentialStyle(0)).toContain('red')
    expect(potentialStyle(10)).toContain('emerald')
    expect(potentialStyle(-3)).toBe(potentialStyle(0))
    expect(potentialStyle(99)).toBe(potentialStyle(10))
  })
})

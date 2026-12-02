import { describe, expect, it } from 'vitest'
import { extractToken } from './session'

describe('extractToken', () => {
  it('reads a valid token fragment', () => {
    expect(extractToken('#token=abcDEF123_-abcDEF123_-')).toBe('abcDEF123_-abcDEF123_-')
  })

  it('ignores normal routes, short tokens and odd characters', () => {
    expect(extractToken('#/leads')).toBeNull()
    expect(extractToken('')).toBeNull()
    expect(extractToken('#token=short')).toBeNull()
    expect(extractToken('#token=abcDEF123_-abcDEF123_-<script>')).toBeNull()
  })
})

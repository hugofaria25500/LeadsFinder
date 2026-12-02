import { describe, expect, it } from 'vitest'
import { leadFormSchema, toRequestBody } from './schema'

const valid = { name: 'Clinica Sol', category: '', address: '', city: '', phone: '', email: '', website: '', status: 'NEW', nextFollowUp: '' } as const

describe('leadFormSchema', () => {
  it('accepts a minimal lead', () => {
    expect(leadFormSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an empty name and non-http websites', () => {
    expect(leadFormSchema.safeParse({ ...valid, name: ' ' }).success).toBe(false)
    expect(leadFormSchema.safeParse({ ...valid, website: 'javascript:alert(1)' }).success).toBe(false)
  })

  it('sends blank optional fields as null', () => {
    const body = toRequestBody({ ...valid, city: '  ', website: 'https://sol.pt' })
    expect(body.city).toBeNull()
    expect(body.website).toBe('https://sol.pt')
  })
})

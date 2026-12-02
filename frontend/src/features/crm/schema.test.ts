import { describe, expect, it } from 'vitest'
import { companyFormSchema, normalizeWebsite, toRequestBody } from './schema'

const valid = {
  categoryId: '1', name: 'Clinica Sol', contactName: '', phone: '', email: '', website: '',
  opportunity: '', value: '', status: 'NEW', nextFollowUp: '',
}

describe('companyFormSchema', () => {
  it('accepts a minimal company and converts the category id to a number', () => {
    const r = companyFormSchema.safeParse(valid)
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.categoryId).toBe(1)
  })

  it('rejects an empty name, a bad email and a non-numeric value', () => {
    expect(companyFormSchema.safeParse({ ...valid, name: '  ' }).success).toBe(false)
    expect(companyFormSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false)
    expect(companyFormSchema.safeParse({ ...valid, value: '12abc' }).success).toBe(false)
  })
})

describe('request conversion', () => {
  it('sends blanks as null and the value as a number', () => {
    const parsed = companyFormSchema.parse({ ...valid, city: 'x', value: '1500', phone: '  ' })
    const body = toRequestBody(parsed)
    expect(body.phone).toBeNull()
    expect(body.value).toBe(1500)
  })

  it('adds https:// to bare domains and never produces other schemes', () => {
    expect(normalizeWebsite('clinica.pt')).toBe('https://clinica.pt')
    expect(normalizeWebsite('http://x.pt')).toBe('http://x.pt')
    expect(normalizeWebsite('')).toBeNull()
    // "javascript:alert(1)" becomes a harmless https:// address; the server also only accepts http(s)
    expect(normalizeWebsite('javascript:alert(1)')?.startsWith('https://')).toBe(true)
  })
})

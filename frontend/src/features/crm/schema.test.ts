import { describe, expect, it } from 'vitest'
import { companyFormSchema, normalizeWebsite, toRequestBody } from './schema'

const valid = {
  categoryId: '1', name: 'Clinica Sol', contactName: '', phone: '912345678', email: '', website: '', location: '',
  notes: '', leadDate: '2026-01-15', status: 'NEW', nextFollowUp: '',
}

/** The error messages the form would list for these values. */
const messages = (input: object) => {
  const r = companyFormSchema.safeParse(input)
  return r.success ? [] : r.error.issues.map((i) => i.message)
}

describe('companyFormSchema', () => {
  it('accepts a minimal lead and converts the category id to a number', () => {
    const r = companyFormSchema.safeParse(valid)
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.categoryId).toBe(1)
  })

  it('accepts an email instead of a phone', () => {
    expect(companyFormSchema.safeParse({ ...valid, phone: '', email: 'a@b.pt' }).success).toBe(true)
  })

  it('says what is missing: name, phone/email and date', () => {
    expect(messages({ ...valid, name: '  ' })).toContain('Indica o nome da empresa')
    expect(messages({ ...valid, phone: ' ', email: '' })).toContain('Indica um telefone ou um email')
    expect(messages({ ...valid, leadDate: '' })).toContain('Indica a data da lead')
  })

  it('rejects a bad email', () => {
    expect(messages({ ...valid, email: 'nope' })).toContain('O email não é válido')
  })
})

describe('request conversion', () => {
  it('sends blanks as null and keeps the date', () => {
    const body = toRequestBody(companyFormSchema.parse({ ...valid, contactName: '  ', notes: ' Ligar de manhã ' }))
    expect(body.contactName).toBeNull()
    expect(body.notes).toBe('Ligar de manhã')
    expect(body.leadDate).toBe('2026-01-15')
  })

  it('adds https:// to bare domains and never produces other schemes', () => {
    expect(normalizeWebsite('clinica.pt')).toBe('https://clinica.pt')
    expect(normalizeWebsite('http://x.pt')).toBe('http://x.pt')
    expect(normalizeWebsite('')).toBeNull()
    // "javascript:alert(1)" becomes a harmless https:// address; the server also only accepts http(s)
    expect(normalizeWebsite('javascript:alert(1)')?.startsWith('https://')).toBe(true)
  })
})

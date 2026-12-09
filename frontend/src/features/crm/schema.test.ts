import { describe, expect, it } from 'vitest'
import { companyFormSchema, normalizeWebsite, toRequestBody } from './schema'

const valid = {
  categoryId: '1', name: 'Clinica Sol', contactName: '', phone: '912345678', email: '', website: '', location: '', potential: '', saleValue: '',
  notes: '', leadDate: '2026-01-15', status: 'NEW', nextAction: '', nextFollowUp: '',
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

  it('accepts a sale value in euros and sends it only for won leads', () => {
    expect(companyFormSchema.safeParse({ ...valid, saleValue: '1 500,50' }).success).toBe(true)
    expect(messages({ ...valid, saleValue: 'abc' })).toContain('O valor da venda não é válido')
    const won = { ...valid, status: 'WON', saleValue: '1500,5' }
    expect(toRequestBody(companyFormSchema.parse(won)).saleValue).toBe(1500.5)
    expect(toRequestBody(companyFormSchema.parse({ ...won, status: 'LOST' })).saleValue).toBeNull()
  })
  it('accepts potential 0 to 10 or empty and rejects the rest', () => {
    for (const ok of ['', '0', '7', '10']) expect(companyFormSchema.safeParse({ ...valid, potential: ok }).success).toBe(true)
    for (const bad of ['11', '-1', 'x']) expect(messages({ ...valid, potential: bad })).toContain('O potencial vai de 0 a 10')
  })

  it('sends the next action, or null when none is chosen', () => {
    expect(toRequestBody(companyFormSchema.parse({ ...valid, nextAction: 'CALL' })).nextAction).toBe('CALL')
    expect(toRequestBody(companyFormSchema.parse(valid)).nextAction).toBeNull()
    expect(companyFormSchema.safeParse({ ...valid, nextAction: 'DANCE' }).success).toBe(false)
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
    expect(body.potential).toBeNull()
    expect(toRequestBody(companyFormSchema.parse({ ...valid, potential: '8' })).potential).toBe(8)
  })

  it('adds https:// to bare domains and never produces other schemes', () => {
    expect(normalizeWebsite('clinica.pt')).toBe('https://clinica.pt')
    expect(normalizeWebsite('http://x.pt')).toBe('http://x.pt')
    expect(normalizeWebsite('')).toBeNull()
    // "javascript:alert(1)" becomes a harmless https:// address; the server also only accepts http(s)
    expect(normalizeWebsite('javascript:alert(1)')?.startsWith('https://')).toBe(true)
  })
})

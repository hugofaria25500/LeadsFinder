import { z } from 'zod'
import { parseEuros } from './format'
import { NEXT_ACTIONS, STATUSES } from './types'

/*
 * Form validation. The server validates again (never trust the client); this gives instant feedback.
 * REQUIRED: company name, category, lead date, and a phone OR an email (so the lead can be reached).
 * Everything else is optional. The messages are shown to the user in a list under the form.
 */
export const companyFormSchema = z
  .object({
    categoryId: z.coerce.number('Escolhe uma categoria').int().positive('Escolhe uma categoria'),
    name: z.string().trim().min(1, 'Indica o nome da empresa').max(200),
    contactName: z.string().max(100),
    phone: z.string().max(40),
    email: z.union([z.literal(''), z.email('O email não é válido')]),
    website: z.string().max(500),
    location: z.string().max(200), // free text
    potential: z.string().regex(/^(\d|10)?$/, 'O potencial vai de 0 a 10'), // "" = not rated
    saleValue: z.string().refine((v) => !Number.isNaN(parseEuros(v)), 'O valor da venda não é válido'), // euros, "" = not reported
    notes: z.string().max(2000),
    leadDate: z.string().min(1, 'Indica a data da lead'), // yyyy-mm-dd from the date input
    status: z.enum(STATUSES),
    nextAction: z.union([z.literal(''), z.enum(NEXT_ACTIONS)]), // '' = none
    nextFollowUp: z.string(), // yyyy-mm-dd from the date input, or empty
  })
  // At least one way to reach the lead.
  .refine((v) => v.phone.trim() !== '' || v.email.trim() !== '', {
    message: 'Indica um telefone ou um email',
    path: ['phone'],
  })

export type CompanyFormValues = z.infer<typeof companyFormSchema>
// What the form holds before validation (categoryId arrives as text from the <select>).
export type CompanyFormInput = z.input<typeof companyFormSchema>

/** "clinica.pt" -> "https://clinica.pt". Keeps http(s) addresses, empties stay empty. */
export function normalizeWebsite(text: string): string | null {
  const t = text.trim()
  if (t === '') return null
  return /^https?:\/\//i.test(t) ? t : `https://${t}`
}

/** Converts form values into the JSON the API expects (blank text becomes null). */
export function toRequestBody(v: CompanyFormValues) {
  const blankToNull = (s: string) => (s.trim() === '' ? null : s.trim())
  return {
    categoryId: v.categoryId,
    name: v.name.trim(),
    contactName: blankToNull(v.contactName),
    phone: blankToNull(v.phone),
    email: blankToNull(v.email),
    website: normalizeWebsite(v.website),
    location: blankToNull(v.location),
    potential: v.potential === '' ? null : Number(v.potential),
    // Only a won lead has a sale value (the server also drops it for other statuses).
    saleValue: v.status === 'WON' ? parseEuros(v.saleValue) : null,
    notes: blankToNull(v.notes),
    leadDate: v.leadDate,
    status: v.status,
    nextAction: v.nextAction === '' ? null : v.nextAction,
    nextFollowUp: blankToNull(v.nextFollowUp),
  }
}

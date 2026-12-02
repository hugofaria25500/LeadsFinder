import { z } from 'zod'
import { STATUSES } from './types'

// Form validation. The server validates again (never trust the client); this gives instant feedback.
export const companyFormSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1, 'Indica o nome da empresa').max(200),
  contactName: z.string().max(100),
  phone: z.string().max(40),
  email: z.union([z.literal(''), z.email('Email inválido')]),
  website: z.string().max(500),
  opportunity: z.string().max(300),
  value: z.string().regex(/^\d{0,9}$/, 'Usa só números inteiros'), // euros, as typed in the input
  status: z.enum(STATUSES),
  nextFollowUp: z.string(), // yyyy-mm-dd from the date input, or empty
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
    opportunity: blankToNull(v.opportunity),
    value: v.value === '' ? null : Number(v.value),
    status: v.status,
    nextFollowUp: blankToNull(v.nextFollowUp),
  }
}

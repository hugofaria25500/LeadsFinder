import { z } from 'zod'
import { LEAD_STATUSES } from './types'

// Form validation. The server validates again (never trust the client), this gives instant feedback.
export const leadFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  category: z.string().max(100),
  address: z.string().max(300),
  city: z.string().max(100),
  phone: z.string().max(40),
  email: z.union([z.literal(''), z.email('Invalid email')]),
  // Empty is fine; otherwise it must be an http(s) address.
  website: z.string().max(500).refine((v) => v === '' || /^https?:\/\/.+/.test(v), 'Must start with http:// or https://'),
  status: z.enum(LEAD_STATUSES),
  nextFollowUp: z.string(), // yyyy-mm-dd from the date input, or empty
})

export type LeadFormValues = z.infer<typeof leadFormSchema>

/** The API rejects empty strings for optional URL fields, so blanks are sent as null. */
export function toRequestBody(values: LeadFormValues) {
  const blankToNull = (v: string) => (v.trim() === '' ? null : v.trim())
  return {
    name: values.name.trim(),
    category: blankToNull(values.category),
    address: blankToNull(values.address),
    city: blankToNull(values.city),
    phone: blankToNull(values.phone),
    email: blankToNull(values.email),
    website: blankToNull(values.website),
    status: values.status,
    nextFollowUp: blankToNull(values.nextFollowUp),
  }
}

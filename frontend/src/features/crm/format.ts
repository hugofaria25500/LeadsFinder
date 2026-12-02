// Small display helpers shared by several screens.

/** "2026-12-20" -> "20/12/2026". Date-only strings are parsed by hand to avoid timezone shifts. */
export function formatDate(iso: string | null): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

/** Today as "yyyy-mm-dd" in the user's own timezone. */
export function todayIso(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** A follow-up is overdue when its date is before today (ISO dates compare correctly as text). */
export const isOverdue = (iso: string | null): boolean => iso !== null && iso < todayIso()

/**
 * Groups a phone number in threes for easy reading: "214046565" -> "214 046 565", "+351214046565" -> "+351 214 046 565".
 * Text with letters (e.g. an extension) is left untouched so nothing typed is lost.
 */
export function formatPhone(text: string): string {
  if (/[^\d\s+().-]/.test(text)) return text
  const groups = text.replace(/\D/g, '').match(/.{1,3}/g) ?? []
  return (text.trimStart().startsWith('+') ? '+' : '') + groups.join(' ')
}

/** "https://www.clinica.pt/contactos" -> "clinica.pt/contactos" (short text to show in a table). */
export const shortUrl = (url: string): string => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

/** Up to two capital letters for an avatar: "Clínica do Sol" -> "CS". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w))
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)
  return letters.toUpperCase()
}

/** "2026-12-02T05:20:06.500000Z" -> "02/12/2026 05:20" in the user's timezone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })
}

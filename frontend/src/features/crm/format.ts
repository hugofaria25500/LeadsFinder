// Small display helpers shared by several screens.

const euro = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

/** 1500 -> "1500 €" (pt-PT formatting). */
export const formatEuro = (value: number | null | undefined): string => (value == null ? '' : euro.format(value))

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

/** "2026-12-02T05:20:06.500000Z" -> "02/12/2026 05:20" in the user's timezone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })
}

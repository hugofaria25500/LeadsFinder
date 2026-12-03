/** Days left at or below which a domain counts as "about to expire". */
export const SOON_DAYS = 30

export type DomainState = 'EXPIRED' | 'SOON' | 'OK'

/** daysLeft comes from the server (negative once expired). */
export const domainState = (daysLeft: number): DomainState => (daysLeft < 0 ? 'EXPIRED' : daysLeft <= SOON_DAYS ? 'SOON' : 'OK')

/** "Expira hoje", "Expira em 12 dias", "Expirou há 3 dias" (singular handled). */
export function daysLabel(daysLeft: number): string {
  const n = Math.abs(daysLeft)
  const days = `${n} ${n === 1 ? 'dia' : 'dias'}`
  if (daysLeft === 0) return 'Expira hoje'
  return daysLeft > 0 ? `Expira em ${days}` : `Expirou há ${days}`
}

/** Badge colours: solid like the status badges. */
export const STATE_STYLE: Record<DomainState, string> = {
  EXPIRED: 'bg-rose-500 text-white',
  SOON: 'bg-amber-400 text-slate-50',
  OK: 'bg-emerald-400 text-slate-50',
}

/** "2026-12-03" + 1 -> "2027-12-03". Feb 29 moves to Feb 28 when the next year has no leap day. */
export function addYears(iso: string, years: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y + years, m - 1, d))
  if (date.getUTCMonth() !== m - 1) date.setUTCDate(0) // overflowed into March: back to the last day of February
  return date.toISOString().slice(0, 10)
}

/** A typed address -> the plain domain: "https://www.ClinicaSol.pt/contactos" -> "clinicasol.pt". */
export function cleanDomain(text: string): string {
  return text.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0]
}

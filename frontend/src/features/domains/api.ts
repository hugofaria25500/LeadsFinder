import { apiFetch } from '../../api/client'

/** Mirrors Dtos.DomainResponse. */
export interface DomainItem {
  id: number
  name: string
  companyId: number | null
  companyName: string | null
  registrar: string | null
  registeredOn: string // yyyy-mm-dd
  expiresOn: string
  annualCost: number | null // euros per year
  daysLeft: number // negative once expired
}

/** What the form sends (Dtos.DomainRequest). */
export interface DomainInput {
  name: string
  companyId: number | null
  registrar: string | null
  registeredOn: string
  expiresOn: string
  annualCost: number | null
}

export const listDomains = () => apiFetch<DomainItem[]>('/api/domains')

export const saveDomain = (id: number | null, body: DomainInput) =>
  apiFetch<DomainItem>(id ? `/api/domains/${id}` : '/api/domains', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) })

export const renewDomain = (id: number) => apiFetch<DomainItem>(`/api/domains/${id}/renew`, { method: 'POST' })
export const deleteDomain = (id: number) => apiFetch<void>(`/api/domains/${id}`, { method: 'DELETE' })

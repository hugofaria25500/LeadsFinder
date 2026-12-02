import { apiFetch } from '../../api/client'
import { toRequestBody, type LeadFormValues } from './schema'
import type { Lead, LeadStatus, Page } from './types'

export interface LeadQuery {
  q: string
  status: LeadStatus | ''
  page: number
  sort: string
  desc: boolean
}

/** Lists leads using the filters/sort/page from the UI. */
export function listLeads(query: LeadQuery) {
  const params = new URLSearchParams({ page: String(query.page), size: '20', sort: query.sort, desc: String(query.desc) })
  if (query.q) params.set('q', query.q)
  if (query.status) params.set('status', query.status)
  return apiFetch<Page<Lead>>(`/api/leads?${params}`)
}

export const getLead = (id: number) => apiFetch<Lead>(`/api/leads/${id}`)

export const createLead = (values: LeadFormValues) =>
  apiFetch<Lead>('/api/leads', { method: 'POST', body: JSON.stringify(toRequestBody(values)) })

export const updateLead = (id: number, values: LeadFormValues) =>
  apiFetch<Lead>(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(toRequestBody(values)) })

export const deleteLead = (id: number) => apiFetch<void>(`/api/leads/${id}`, { method: 'DELETE' })

import { apiFetch } from '../../api/client'
import { toRequestBody, type LeadFormValues } from './schema'
import type { Lead, LeadStatus, Note, Page, StatusChange } from './types'

export interface LeadQuery {
  q: string
  status: LeadStatus | ''
  page: number
  sort: string
  desc: boolean
  minScore?: number // only leads with at least this opportunity score
  size?: number // page size, defaults to 20
}

/** Lists leads using the filters/sort/page from the UI. */
export function listLeads(query: LeadQuery) {
  const params = new URLSearchParams({ page: String(query.page), size: String(query.size ?? 20), sort: query.sort, desc: String(query.desc) })
  if (query.q) params.set('q', query.q)
  if (query.status) params.set('status', query.status)
  if (query.minScore) params.set('minScore', String(query.minScore))
  return apiFetch<Page<Lead>>(`/api/leads?${params}`)
}

export const getLead = (id: number) => apiFetch<Lead>(`/api/leads/${id}`)

export const createLead = (values: LeadFormValues) =>
  apiFetch<Lead>('/api/leads', { method: 'POST', body: JSON.stringify(toRequestBody(values)) })

export const updateLead = (id: number, values: LeadFormValues) =>
  apiFetch<Lead>(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(toRequestBody(values)) })

export const deleteLead = (id: number) => apiFetch<void>(`/api/leads/${id}`, { method: 'DELETE' })

/** Kanban: change only the pipeline stage. */
export const changeLeadStatus = (id: number, status: LeadStatus) =>
  apiFetch<Lead>(`/api/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })

export const listNotes = (id: number) => apiFetch<Note[]>(`/api/leads/${id}/notes`)
export const addNote = (id: number, content: string) =>
  apiFetch<Note>(`/api/leads/${id}/notes`, { method: 'POST', body: JSON.stringify({ content }) })
export const deleteNote = (id: number, noteId: number) =>
  apiFetch<void>(`/api/leads/${id}/notes/${noteId}`, { method: 'DELETE' })

export const listHistory = (id: number) => apiFetch<StatusChange[]>(`/api/leads/${id}/history`)

/** Downloads and scores the lead's website. */
export const analyzeLead = (id: number) => apiFetch<Lead>(`/api/leads/${id}/analyze`, { method: 'POST' })

/** Analyzes leads whose website was never checked. */
export const analyzePending = () => apiFetch<{ analyzed: number }>('/api/leads/analyze-pending?limit=20', { method: 'POST' })

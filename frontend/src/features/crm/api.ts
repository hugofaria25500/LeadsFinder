import { apiFetch } from '../../api/client'
import type { CompanyFormValues } from './schema'
import { toRequestBody } from './schema'
import type { Category, ColorName, Company, Dashboard, Note, Page, Status } from './types'

// ---------- categories ----------
export const listCategories = () => apiFetch<Category[]>('/api/categories')

export const saveCategory = (id: number | null, body: { name: string; color: ColorName }) =>
  apiFetch<Category>(id ? `/api/categories/${id}` : '/api/categories', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(body),
  })

export const deleteCategory = (id: number) => apiFetch<void>(`/api/categories/${id}`, { method: 'DELETE' })

// ---------- companies ----------
export interface CompanyQuery {
  categoryId: number
  q: string
  sort: string
  desc: boolean
  from: string // lead date range, yyyy-mm-dd or ''
  to: string
  dueOnly: boolean // only leads whose next contact is today or overdue
}

/** Up to 100 leads of one category (more than enough for a personal CRM; the filters narrow it down). */
export const listCompanies = (query: CompanyQuery) => {
  const params = new URLSearchParams({
    categoryId: String(query.categoryId), size: '100', sort: query.sort, desc: String(query.desc),
  })
  if (query.q) params.set('q', query.q)
  if (query.from) params.set('from', query.from)
  if (query.to) params.set('to', query.to)
  if (query.dueOnly) params.set('dueOnly', 'true')
  return apiFetch<Page<Company>>(`/api/companies?${params}`)
}

export const getCompany = (id: number) => apiFetch<Company>(`/api/companies/${id}`)

export const saveCompany = (id: number | null, values: CompanyFormValues) =>
  apiFetch<Company>(id ? `/api/companies/${id}` : '/api/companies', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(toRequestBody(values)),
  })

export const changeStatus = (id: number, status: Status) =>
  apiFetch<Company>(`/api/companies/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })

export const deleteCompany = (id: number) => apiFetch<void>(`/api/companies/${id}`, { method: 'DELETE' })

// ---------- notes ----------
export const listNotes = (id: number) => apiFetch<Note[]>(`/api/companies/${id}/notes`)
export const addNote = (id: number, content: string) =>
  apiFetch<Note>(`/api/companies/${id}/notes`, { method: 'POST', body: JSON.stringify({ content }) })
export const clearNotes = (id: number) => apiFetch<void>(`/api/companies/${id}/notes`, { method: 'DELETE' })
export const deleteNote = (id: number, noteId: number) =>
  apiFetch<void>(`/api/companies/${id}/notes/${noteId}`, { method: 'DELETE' })

// ---------- dashboard ----------
export const getDashboard = () => apiFetch<Dashboard>('/api/dashboard')

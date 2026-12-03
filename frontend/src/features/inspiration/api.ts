import { apiFetch } from '../../api/client'
import type { Inspiration, InspirationInput } from './types'

export const listInspirations = (categoryId: number) => apiFetch<Inspiration[]>(`/api/inspirations?categoryId=${categoryId}`)

export const saveInspiration = (id: number | null, body: InspirationInput & { categoryId: number }) =>
  apiFetch<Inspiration>(id ? `/api/inspirations/${id}` : '/api/inspirations', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(body),
  })

export const deleteInspiration = (id: number) => apiFetch<void>(`/api/inspirations/${id}`, { method: 'DELETE' })

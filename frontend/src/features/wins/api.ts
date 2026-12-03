import { apiFetch } from '../../api/client'
import type { ColorName } from '../crm/types'

/** Mirrors Dtos.WinResponse. */
export interface Win {
  id: number
  name: string
  contactName: string | null
  phone: string | null
  potential: number | null
  categoryId: number
  categoryName: string
  categoryColor: ColorName
  wonAt: string // ISO instant
}

export const listWins = () => apiFetch<Win[]>('/api/wins')

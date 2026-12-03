import { apiFetch } from '../../api/client'
import type { ColorName } from '../crm/types'

/** Mirrors Dtos.SaleResponse: a won lead and what it was sold for. */
export interface Sale {
  id: number
  name: string
  contactName: string | null
  phone: string | null
  potential: number | null
  saleValue: number | null // euros, null = not reported yet
  categoryId: number
  categoryName: string
  categoryColor: ColorName
  wonAt: string // ISO instant
}

export const listSales = () => apiFetch<Sale[]>('/api/sales')

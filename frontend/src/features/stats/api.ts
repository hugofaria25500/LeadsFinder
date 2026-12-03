import { apiFetch } from '../../api/client'
import type { ColorName, Status } from '../crm/types'

export interface CategoryStat { id: number; name: string; color: ColorName; total: number; open: number; won: number; lost: number }
export interface MonthStat { month: string; created: number; won: number }

/** Mirrors Dtos.StatsResponse. */
export interface Stats {
  total: number
  open: number
  won: number
  lost: number
  conversionRate: number | null
  averagePotential: number | null
  rated: number
  withWebsite: number
  overdue: number
  byStatus: Record<Status, number>
  byCategory: CategoryStat[]
  perMonth: MonthStat[]
  potentialCounts: number[] // index = rating 0..10
}

export const getStats = () => apiFetch<Stats>('/api/stats')

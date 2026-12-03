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
  costs: number // euros of the costs tied to this lead so far
  categoryId: number
  categoryName: string
  categoryColor: ColorName
  wonAt: string // ISO instant
}

export type Recurrence = 'ONCE' | 'MONTHLY' | 'YEARLY'

/** Mirrors Dtos.ExpenseResponse. */
export interface Expense {
  id: number
  name: string
  amount: number
  startDate: string // yyyy-mm-dd
  recurrence: Recurrence
  endDate: string | null
  companyId: number | null
  companyName: string | null
  spent: number // euros added up until today
}

/** What the cost form sends (Dtos.ExpenseRequest). */
export interface ExpenseInput {
  name: string
  amount: number
  startDate: string
  recurrence: Recurrence
  endDate: string | null
  companyId: number | null
}

/** Mirrors Dtos.FinanceResponse. */
export interface Finance {
  revenue: number
  costs: number
  profit: number
  monthlyCost: number
  perMonth: { month: string; revenue: number; costs: number }[]
}

export const listSales = () => apiFetch<Sale[]>('/api/sales')
export const getFinance = () => apiFetch<Finance>('/api/finance')
export const listExpenses = () => apiFetch<Expense[]>('/api/expenses')

export const saveExpense = (id: number | null, body: ExpenseInput) =>
  apiFetch<Expense>(id ? `/api/expenses/${id}` : '/api/expenses', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) })

export const deleteExpense = (id: number) => apiFetch<void>(`/api/expenses/${id}`, { method: 'DELETE' })

export const RECURRENCE_LABEL: Record<Recurrence, string> = { ONCE: 'Única', MONTHLY: 'Mensal', YEARLY: 'Anual' }

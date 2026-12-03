import type { Sale } from './api'

/** Totals of the sales page. average = value per reported sale (null when none has a value). */
export function summarise(sales: Sale[]) {
  const valued = sales.filter((s) => s.saleValue != null)
  const total = valued.reduce((sum, s) => sum + (s.saleValue ?? 0), 0)
  return {
    count: sales.length,
    total,
    average: valued.length ? total / valued.length : null,
    missing: sales.length - valued.length, // won leads whose value was not reported yet
  }
}

/** Revenue per calendar month for the last `months` months, oldest first ("2026-12" keys). */
export function revenuePerMonth(sales: Sale[], now: Date, months = 6): { month: string; revenue: number }[] {
  const keys = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  return keys.map((month) => ({
    month,
    revenue: sales.filter((s) => s.wonAt.slice(0, 7) === month).reduce((sum, s) => sum + (s.saleValue ?? 0), 0),
  }))
}

import type { Sale } from './api'

/** Totals of the sales tab. average = value per reported sale (null when none has a value). */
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

import { describe, expect, it } from 'vitest'
import type { Sale } from './api'
import { revenuePerMonth, summarise } from './totals'

const sale = (saleValue: number | null, wonAt: string): Sale =>
  ({ id: 1, name: 'x', contactName: null, phone: null, potential: null, saleValue, categoryId: 1, categoryName: 'c', categoryColor: 'indigo', wonAt })

describe('sales totals', () => {
  const sales = [sale(1000, '2026-12-03T10:00:00Z'), sale(500, '2026-11-20T10:00:00Z'), sale(null, '2026-12-01T10:00:00Z')]
  it('sums only reported values and counts the missing ones', () => {
    expect(summarise(sales)).toEqual({ count: 3, total: 1500, average: 750, missing: 1 })
    expect(summarise([]).average).toBeNull()
  })
  it('groups revenue by month, oldest first, with empty months', () => {
    const months = revenuePerMonth(sales, new Date(2026, 11, 15))
    expect(months.map((m) => m.month)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'])
    expect(months.map((m) => m.revenue)).toEqual([0, 0, 0, 0, 500, 1000])
  })
})

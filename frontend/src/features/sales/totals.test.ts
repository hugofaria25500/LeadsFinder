import { describe, expect, it } from 'vitest'
import type { Sale } from './api'
import { summarise } from './totals'

const sale = (saleValue: number | null): Sale =>
  ({ id: 1, name: 'x', contactName: null, phone: null, potential: null, saleValue, costs: 0, categoryId: 1, categoryName: 'c', categoryColor: 'indigo', wonAt: '2026-12-03T10:00:00Z' })

describe('sales totals', () => {
  it('sums only reported values and counts the missing ones', () => {
    expect(summarise([sale(1000), sale(500), sale(null)])).toEqual({ count: 3, total: 1500, average: 750, missing: 1 })
    expect(summarise([]).average).toBeNull()
  })
})

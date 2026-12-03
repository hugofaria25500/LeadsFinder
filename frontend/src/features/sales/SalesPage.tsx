import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Card, EmptyState, PageHeader, Stat } from '../../components/ui'
import { ROUTES } from '../../routes'
import { formatDate, formatEuro, formatPhone, initials } from '../crm/format'
import { COLOR_STYLE, avatarColor } from '../crm/types'
import { barPercent, monthLabel } from '../stats/format'
import { listSales } from './api'
import { revenuePerMonth, summarise } from './totals'

/**
 * "Vendas": the leads you won and what each one was sold for. The value is typed in the lead form
 * (it shows up when the status is "Ganho"); leads still without a value are marked so you can fill them in.
 */
export function SalesPage() {
  const sales = useQuery({ queryKey: ['sales'], queryFn: listSales })
  const list = sales.data ?? []
  const totals = summarise(list)
  const months = revenuePerMonth(list, new Date())
  const maxRevenue = Math.max(...months.map((m) => m.revenue))

  return (
    <div>
      <PageHeader title="Vendas" subtitle="O que já vendeste, lead a lead." />

      {sales.isSuccess && list.length === 0 ? (
        <EmptyState title="Ainda sem vendas" text="Quando passares uma lead a “Ganho”, indica o valor da venda no formulário e ela aparece aqui." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat icon="euro" label="Total vendido" value={formatEuro(totals.total)} accent="from-emerald-500/20" />
            <Stat icon="trophy" label="Vendas" value={String(totals.count)} accent="from-indigo-500/20" />
            <Stat icon="chart" label="Valor médio por venda" value={formatEuro(totals.average)} accent="from-violet-500/20" />
            <Stat icon="alert" label="Sem valor indicado" value={String(totals.missing)} accent="from-amber-500/20" />
          </div>

          {/* Revenue of the last six months */}
          <Card className="mt-4 p-5">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Vendido nos últimos 6 meses</h2>
            <div className="flex h-40 items-end justify-between gap-2">
              {months.map((m) => (
                <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={formatEuro(m.revenue)}>
                  <span className="text-[11px] text-slate-500">{m.revenue > 0 ? formatEuro(m.revenue) : ''}</span>
                  <div className="flex w-full max-w-16 flex-1 items-end">
                    <div className="w-full rounded-t-md bg-emerald-400" style={{ height: `${barPercent(m.revenue, maxRevenue)}%` }} />
                  </div>
                  <span className="text-xs text-slate-500">{monthLabel(m.month)}</span>
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((s) => (
              <Link key={s.id} to={`${ROUTES.category({ id: s.categoryId, name: s.categoryName })}?lead=${s.id}`} className="block">
                <Card className="h-full bg-gradient-to-br from-emerald-500/10 to-transparent p-5 transition hover:ring-emerald-400/40">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${COLOR_STYLE[avatarColor(s.name)].soft}`}>
                      {initials(s.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{s.name}</p>
                      <p className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span className={`h-1.5 w-1.5 rounded-full ${COLOR_STYLE[s.categoryColor].dot}`} /> {s.categoryName}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    {s.saleValue != null
                      ? <p className="text-2xl font-semibold tracking-tight text-emerald-400">{formatEuro(s.saleValue)}</p>
                      : <p className="flex items-center gap-1.5 text-sm text-amber-400"><Icon name="alert" className="h-4 w-4" /> Indica o valor</p>}
                    <span className="min-w-0 truncate pl-3 text-sm text-slate-500">{s.contactName ?? (s.phone ? formatPhone(s.phone) : '')}</span>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">Ganha a {formatDate(s.wonAt.slice(0, 10))}</p>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

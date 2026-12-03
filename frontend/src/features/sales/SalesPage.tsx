import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Button, Card, EmptyState, PageHeader, Stat } from '../../components/ui'
import { ROUTES } from '../../routes'
import { formatDate, formatEuro, formatPhone, initials } from '../crm/format'
import { COLOR_STYLE, avatarColor } from '../crm/types'
import { barPercent, monthLabel } from '../stats/format'
import { RECURRENCE_LABEL, deleteExpense, getFinance, listExpenses, listSales, type Expense } from './api'
import { ExpenseDialog } from './ExpenseDialog'
import { summarise } from './totals'

/**
 * "Vendas": money in and out. On top, what you sold, what it cost and what is left (profit); below, two tabs:
 * the sales (a value is typed in the lead form when its status is "Ganho") and the costs (domains, subscriptions...).
 */
export function SalesPage() {
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'custos' ? 'custos' : 'vendas'
  const [editing, setEditing] = useState<Expense | 'new' | null>(null)

  const sales = useQuery({ queryKey: ['sales'], queryFn: listSales })
  const finance = useQuery({ queryKey: ['finance'], queryFn: getFinance })
  const expenses = useQuery({ queryKey: ['expenses'], queryFn: listExpenses })
  const remove = useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => { for (const key of ['expenses', 'finance', 'sales']) queryClient.invalidateQueries({ queryKey: [key] }) },
  })

  const list = sales.data ?? []
  const totals = summarise(list)
  const f = finance.data
  const months = f?.perMonth ?? []
  const maxMonth = Math.max(0, ...months.flatMap((m) => [m.revenue, m.costs]))

  return (
    <div>
      <PageHeader title="Vendas" subtitle="O que entra, o que sai e o que fica."
        actions={tab === 'custos' ? <Button variant="primary" onClick={() => setEditing('new')}><Icon name="plus" /> Novo custo</Button> : undefined} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon="euro" label="Total vendido" value={formatEuro(f?.revenue ?? 0)} accent="from-emerald-500/20" />
        <Stat icon="inbox" label="Custos até hoje" value={formatEuro(f?.costs ?? 0)} accent="from-rose-500/20" />
        <Stat icon="chart" label="Lucro" value={formatEuro(f?.profit ?? 0)} accent="from-indigo-500/20" />
        <Stat icon="clock" label="Custo fixo por mês" value={formatEuro(f?.monthlyCost ?? 0)} accent="from-amber-500/20" />
      </div>

      {/* Last six months: sold next to spent */}
      <Card className="mt-4 p-5">
        <h2 className="mb-1 text-sm font-semibold text-slate-900">Últimos 6 meses</h2>
        <p className="mb-4 flex gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Vendido</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" /> Custos</span>
        </p>
        <div className="flex h-44 items-end justify-between gap-2">
          {months.map((m) => (
            <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <div className="flex h-full w-full items-end justify-center gap-1">
                <MoneyBar value={m.revenue} max={maxMonth} className="bg-emerald-400" />
                <MoneyBar value={m.costs} max={maxMonth} className="bg-rose-400" />
              </div>
              <span className="text-xs text-slate-500">{monthLabel(m.month)}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-5 mt-6 flex gap-1 border-b border-white/5">
        {([['vendas', 'Vendas', 'trophy'], ['custos', 'Custos', 'inbox']] as const).map(([key, label, icon]) => (
          <button key={key} onClick={() => setParams(key === 'vendas' ? {} : { tab: key }, { replace: true })}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === key ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>
            <Icon name={icon} className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'vendas' ? (
        sales.isSuccess && list.length === 0 ? (
          <EmptyState title="Ainda sem vendas" text="Quando passares uma lead a “Ganho”, indica o valor da venda no formulário e ela aparece aqui." />
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {totals.count} {totals.count === 1 ? 'venda' : 'vendas'} · valor médio {formatEuro(totals.average)}
              {totals.missing > 0 && ` · ${totals.missing} sem valor indicado`}
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                    {/* Only when costs were tied to this sale: what is left after them */}
                    {s.saleValue != null && s.costs > 0 && (
                      <p className="mt-2 text-xs text-slate-500">Custos {formatEuro(s.costs)} · lucro {formatEuro(s.saleValue - s.costs)}</p>
                    )}
                    <p className="mt-3 text-xs text-slate-500">Ganha a {formatDate(s.wonAt.slice(0, 10))}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )
      ) : (
        expenses.isSuccess && expenses.data.length === 0 ? (
          <EmptyState title="Ainda sem custos" text="Regista domínios, subscrições e ferramentas para veres o lucro real."
            action={<Button variant="primary" onClick={() => setEditing('new')}>Registar o primeiro</Button>} />
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">O custo anual dos domínios (página Domínios) já conta aqui nos totais e no lucro; não o registes duas vezes.</p>
            {expenses.data?.map((e) => (
              // The whole row opens the edit form; "Apagar" stops the click so it only deletes.
              <Card key={e.id} role="button" tabIndex={0} aria-label={`Editar ${e.name}`} onClick={() => setEditing(e)}
                onKeyDown={(ev) => { if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); setEditing(e) } }}
                className="flex cursor-pointer items-center gap-4 p-4 transition hover:ring-indigo-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{e.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {RECURRENCE_LABEL[e.recurrence]} · desde {formatDate(e.startDate)}
                    {e.endDate && ` até ${formatDate(e.endDate)}`}
                    {e.companyName && ` · ${e.companyName}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-rose-400">{formatEuro(e.amount)}{e.recurrence === 'MONTHLY' ? ' /mês' : e.recurrence === 'YEARLY' ? ' /ano' : ''}</p>
                  <p className="text-xs text-slate-500">gasto até hoje {formatEuro(e.spent)}</p>
                </div>
                <Button variant="danger" size="sm"
                  onClick={(ev) => { ev.stopPropagation(); if (window.confirm('Apagar este custo?')) remove.mutate(e.id) }}>
                  <Icon name="trash" className="h-3.5 w-3.5" /> Apagar
                </Button>
              </Card>
            ))}
          </div>
        )
      )}

      {editing && <ExpenseDialog existing={editing === 'new' ? undefined : editing} sales={list} onClose={() => setEditing(null)} />}
    </div>
  )
}

/** One vertical bar of the chart, sized against the biggest amount; the amount sits on top. */
function MoneyBar({ value, max, className }: { value: number; max: number; className: string }) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end" title={formatEuro(value)}>
      <span className="mb-1 text-[10px] text-slate-500">{value > 0 ? Math.round(value) : ''}</span>
      <div className={`w-full rounded-t-md ${className}`} style={{ height: `${barPercent(value, max) * 0.8}%` }} />
    </div>
  )
}

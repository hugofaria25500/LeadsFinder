import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Card, EmptyState, PageHeader, Stat } from '../../components/ui'
import { ROUTES } from '../../routes'
import { COLOR_STYLE, potentialStyle } from '../crm/types'
import { getStats } from './api'
import { average, barPercent, monthLabel, percent } from './format'

/** Statistics: the numbers behind the pipeline, how each category performs, and how the potential ratings are spread. */
export function StatsPage() {
  const stats = useQuery({ queryKey: ['stats'], queryFn: getStats })
  const s = stats.data

  if (!s) return <PageHeader title="Estatísticas" />
  if (s.total === 0) {
    return (
      <div>
        <PageHeader title="Estatísticas" subtitle="Os números das tuas leads." />
        <EmptyState title="Ainda sem dados" text="Quando tiveres leads, os números aparecem aqui." />
      </div>
    )
  }

  const maxMonth = Math.max(...s.perMonth.flatMap((m) => [m.created, m.won]))
  const maxPotential = Math.max(...s.potentialCounts)

  return (
    <div>
      <PageHeader title="Estatísticas" subtitle="Os números das tuas leads." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon="database" label="Total de leads" value={String(s.total)} accent="from-violet-500/20" />
        <Stat icon="inbox" label="Em aberto" value={String(s.open)} accent="from-indigo-500/20" />
        <Stat icon="trophy" label="Ganhas" value={String(s.won)} accent="from-emerald-500/20" />
        <Stat icon="close" label="Perdidas" value={String(s.lost)} accent="from-rose-500/20" />
        <Stat icon="chart" label="Taxa de conversão" value={percent(s.conversionRate)} accent="from-teal-500/20" />
        <Stat icon="user" label={`Potencial médio (${s.rated} avaliadas)`} value={average(s.averagePotential)} accent="from-amber-500/20" />
        <Stat icon="globe" label="Leads com site" value={`${s.withWebsite}/${s.total}`} accent="from-blue-500/20" />
        <Stat icon="clock" label="Contactos em atraso" value={String(s.overdue)} accent="from-orange-500/20" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Last six months: leads added next to leads won */}
        <Card className="p-5">
          <h2 className="mb-1 text-sm font-semibold text-slate-900">Últimos 6 meses</h2>
          <p className="mb-4 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-indigo-400" /> Leads novas</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Ganhas</span>
          </p>
          <div className="flex h-44 items-end justify-between gap-2">
            {s.perMonth.map((m) => (
              <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end justify-center gap-1">
                  <Bar value={m.created} max={maxMonth} className="bg-indigo-400" label={`${m.created} novas`} />
                  <Bar value={m.won} max={maxMonth} className="bg-emerald-400" label={`${m.won} ganhas`} />
                </div>
                <span className="text-xs text-slate-500">{monthLabel(m.month)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* How the 0-10 ratings are spread (same colours as the badges) */}
        <Card className="p-5">
          <h2 className="mb-1 text-sm font-semibold text-slate-900">Distribuição do potencial</h2>
          <p className="mb-4 text-xs text-slate-500">{s.total - s.rated === 1 ? '1 lead ainda sem avaliação.' : `${s.total - s.rated} leads ainda sem avaliação.`}</p>
          <div className="flex h-44 items-end justify-between gap-1.5">
            {s.potentialCounts.map((count, n) => (
              <div key={n} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end">
                  <Bar value={count} max={maxPotential} className={potentialStyle(n).split(' ')[0]} label={`${count} com ${n}/10`} />
                </div>
                <span className="text-xs text-slate-500">{n}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* One row per category: open / won / lost as a bar, plus the conversion */}
      <Card className="mt-4 p-5">
        <h2 className="mb-1 text-sm font-semibold text-slate-900">Por categoria</h2>
        <p className="mb-4 flex gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-indigo-400" /> Em aberto</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Ganhas</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" /> Perdidas</span>
        </p>
        <ul className="space-y-4">
          {s.byCategory.map((c) => (
            <li key={c.id}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <Link to={ROUTES.category(c)} className="flex min-w-0 items-center gap-2 font-medium text-slate-900 hover:underline">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${COLOR_STYLE[c.color].dot}`} />
                  <span className="truncate">{c.name}</span>
                </Link>
                <span className="shrink-0 text-xs text-slate-500">
                  {c.total} leads · conversão {percent(c.won + c.lost === 0 ? null : (100 * c.won) / (c.won + c.lost))}
                </span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="bg-indigo-400" style={{ width: `${(c.open / Math.max(c.total, 1)) * 100}%` }} title={`${c.open} em aberto`} />
                <div className="bg-emerald-400" style={{ width: `${(c.won / Math.max(c.total, 1)) * 100}%` }} title={`${c.won} ganhas`} />
                <div className="bg-rose-400" style={{ width: `${(c.lost / Math.max(c.total, 1)) * 100}%` }} title={`${c.lost} perdidas`} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

/** One vertical bar; its height is relative to the biggest value of the chart, and the number sits on top. */
function Bar({ value, max, className, label }: { value: number; max: number; className: string; label: string }) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end" title={label}>
      <span className="mb-1 text-[11px] text-slate-500">{value > 0 ? value : ''}</span>
      <div className={`w-full rounded-t-md ${className}`} style={{ height: `${barPercent(value, max) * 0.8}%` }} />
    </div>
  )
}

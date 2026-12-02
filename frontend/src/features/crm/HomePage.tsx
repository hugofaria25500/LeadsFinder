import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../../components/icons'
import { Button, Card, EmptyState, PageHeader } from '../../components/ui'
import { ROUTES } from '../../routes'
import { getDashboard, listCategories } from './api'
import { CategoryDialog } from './CategoryDialog'
import { formatDate, isOverdue } from './format'
import { COLOR_STYLE, STATUSES, STATUS_DOT, STATUS_LABEL, STATUS_STYLE } from './types'

/** Home: the numbers that matter, the pipeline, what to follow up today, and all categories. */
export function HomePage() {
  const [creating, setCreating] = useState(false)
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  const d = dashboard.data
  const none = categories.isSuccess && categories.data.length === 0

  return (
    <div>
      <PageHeader title="Início" subtitle="O resumo das tuas leads."
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Icon name="plus" /> Nova categoria</Button>} />

      {none ? (
        <EmptyState title="Começa por criar uma categoria"
          text="Uma categoria agrupa as leads que vais prospectar, por exemplo “Clínicas dentárias” ou “Restaurantes”."
          action={<Button variant="primary" onClick={() => setCreating(true)}><Icon name="plus" /> Nova categoria</Button>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat icon="inbox" label="Leads em aberto" value={d ? String(d.openCompanies) : '–'} accent="from-indigo-500/20" />
            <Stat icon="clock" label="Para contactar" value={d ? String(d.followUpsDue.length) : '–'} accent="from-amber-500/20" />
            <Stat icon="user" label="Ganhas" value={d ? String(d.byStatus.WON) : '–'} accent="from-emerald-500/20" />
            <Stat icon="database" label="Total de leads" value={d ? String(d.totalCompanies) : '–'} accent="from-violet-500/20" />
          </div>

          {/* Pipeline: one segment per stage, as wide as the number of leads in it. */}
          {d && d.totalCompanies > 0 && (
            <Card className="mt-4 p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Funil de vendas</h2>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                {STATUSES.filter((s) => d.byStatus[s] > 0).map((s) => (
                  <div key={s} className={STATUS_DOT[s]} style={{ width: `${(d.byStatus[s] / d.totalCompanies) * 100}%` }}
                    title={`${STATUS_LABEL[s]}: ${d.byStatus[s]}`} />
                ))}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                {STATUSES.map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${STATUS_DOT[s]}`} />
                    {STATUS_LABEL[s]} <span className="font-semibold text-slate-700">{d.byStatus[s]}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-5">
            <section className="lg:col-span-3">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Categorias</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {categories.data?.map((c) => (
                  <Link key={c.id} to={ROUTES.category(c)}>
                    <Card className="group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:ring-white/15">
                      {/* Coloured strip on top, in the category colour */}
                      <span className={`absolute inset-x-0 top-0 h-1 ${COLOR_STYLE[c.color].dot}`} />
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${COLOR_STYLE[c.color].dot}`} />
                        <p className="font-medium text-slate-900">{c.name}</p>
                      </div>
                      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{c.openCount}
                        <span className="ml-1.5 text-sm font-normal text-slate-500">em aberto</span></p>
                      <p className="mt-0.5 text-xs text-slate-400">{c.companyCount} {c.companyCount === 1 ? 'lead' : 'leads'} no total</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            <section className="lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Para contactar</h2>
              <Card className="divide-y divide-white/5 overflow-hidden">
                {d?.followUpsDue.map((item) => (
                  <Link key={item.id} to={`${ROUTES.category({ id: item.categoryId, name: item.categoryName })}?lead=${item.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-100">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="truncate text-xs text-slate-500">{item.categoryName}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[item.status]}`}>{STATUS_LABEL[item.status]}</span>
                      <p className={`mt-1 text-xs ${isOverdue(item.nextFollowUp) ? 'font-medium text-rose-500' : 'text-slate-500'}`}>
                        {formatDate(item.nextFollowUp)}
                      </p>
                    </div>
                  </Link>
                ))}
                {d?.followUpsDue.length === 0 && <p className="px-4 py-10 text-center text-sm text-slate-400">Nada para hoje. 🎉</p>}
              </Card>
            </section>
          </div>
        </>
      )}

      {creating && <CategoryDialog onClose={() => setCreating(false)} />}
    </div>
  )
}

/** A number card with an icon and a soft coloured glow in the corner. */
function Stat({ icon, label, value, accent }: { icon: IconName; label: string; value: string; accent: string }) {
  return (
    <Card className={`relative overflow-hidden bg-gradient-to-br ${accent} to-transparent p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-600"><Icon name={icon} /></span>
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
    </Card>
  )
}

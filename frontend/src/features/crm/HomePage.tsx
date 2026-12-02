import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState, PageHeader } from '../../components/ui'
import { getDashboard, listCategories } from './api'
import { CategoryDialog } from './CategoryDialog'
import { formatDate, formatEuro, isOverdue } from './format'
import { COLOR_STYLE, STATUS_LABEL, STATUS_STYLE } from './types'

/** Home: the numbers that matter, what to follow up today, and all categories. */
export function HomePage() {
  const [creating, setCreating] = useState(false)
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  const d = dashboard.data
  const none = categories.isSuccess && categories.data.length === 0

  return (
    <div>
      <PageHeader title="Início" subtitle="O resumo das tuas oportunidades."
        actions={<Button variant="primary" onClick={() => setCreating(true)}>+ Nova categoria</Button>} />

      {none ? (
        <EmptyState title="Começa por criar uma categoria"
          text="Uma categoria agrupa as empresas que vais prospectar, por exemplo “Clínicas dentárias” ou “Restaurantes”."
          action={<Button variant="primary" onClick={() => setCreating(true)}>+ Nova categoria</Button>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Em aberto" value={d ? String(d.openCompanies) : '–'} />
            <Stat label="Valor em aberto" value={d ? formatEuro(d.openValue) : '–'} />
            <Stat label="Valor ganho" value={d ? formatEuro(d.wonValue) : '–'} tone="text-emerald-600" />
            <Stat label="Empresas" value={d ? String(d.totalCompanies) : '–'} />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-5">
            <section className="lg:col-span-3">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Categorias</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {categories.data?.map((c) => (
                  <Link key={c.id} to={`/c/${c.id}`}>
                    <Card className="p-5 transition hover:shadow-md hover:ring-slate-300">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${COLOR_STYLE[c.color].dot}`} />
                        <p className="font-medium text-slate-900">{c.name}</p>
                      </div>
                      <p className="mt-3 text-2xl font-semibold text-slate-900">{c.openCount}
                        <span className="ml-1 text-sm font-normal text-slate-500">em aberto</span></p>
                      <p className="text-xs text-slate-400">{c.companyCount} {c.companyCount === 1 ? "empresa" : "empresas"} no total</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            <section className="lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Para contactar</h2>
              <Card className="divide-y divide-slate-100">
                {d?.followUpsDue.map((item) => (
                  <Link key={item.id} to={`/c/${item.categoryId}?empresa=${item.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="truncate text-xs text-slate-500">{item.categoryName}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[item.status]}`}>{STATUS_LABEL[item.status]}</span>
                      <p className={`mt-1 text-xs ${isOverdue(item.nextFollowUp) ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
                        {formatDate(item.nextFollowUp)}
                      </p>
                    </div>
                  </Link>
                ))}
                {d?.followUpsDue.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-400">Nada para hoje. 🎉</p>}
              </Card>
            </section>
          </div>
        </>
      )}

      {creating && <CategoryDialog onClose={() => setCreating(false)} />}
    </div>
  )
}

function Stat({ label, value, tone = 'text-slate-900' }: { label: string; value: string; tone?: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tracking-tight ${tone}`}>{value}</p>
    </Card>
  )
}

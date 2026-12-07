import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { apiFetch, isInstalledApp } from '../api/client'
import { listCategories } from '../features/crm/api'
import { listDomains } from '../features/domains/api'
import { domainState } from '../features/domains/state'
import { CategoryDialog } from '../features/crm/CategoryDialog'
import { COLOR_STYLE } from '../features/crm/types'
import { ROUTES } from '../routes'
import { Icon } from './icons'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-500/20' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

/** App shell: sidebar with the categories on the left, the current page on the right. */
export function Layout() {
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const [creating, setCreating] = useState(false)
  const domains = useQuery({ queryKey: ['domains'], queryFn: listDomains })
  const attention = (domains.data ?? []).filter((d) => domainState(d.daysLeft) !== 'OK').length

  // The installed app has no window to close, so it offers its own Quit button that stops the local server.
  const quit = useMutation({ mutationFn: () => apiFetch<void>('/api/shutdown', { method: 'POST' }) })

  if (quit.isSuccess) {
    return (
      <div className="flex h-screen items-center justify-center text-center">
        <div>
          <h1 className="text-xl font-semibold">O LeadsFinder foi fechado</h1>
          <p className="mt-2 text-sm text-slate-500">Podes fechar este separador. Para voltar, abre o LeadsFinder pelo atalho.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen">
      <nav className="flex w-64 shrink-0 flex-col border-r border-white/5 bg-surface/95 px-3 py-5">
        <div className="mb-7 flex items-center gap-3 px-3">
          {/* Same image as the browser tab icon (public/favicon.svg) */}
          <img src="./favicon.svg" alt="" className="h-9 w-9 rounded-xl shadow-lg shadow-indigo-900/50" />
          <span className="text-lg font-semibold tracking-tight">LeadsFinder</span>
        </div>

        <NavLink to={ROUTES.home} end className={linkClass}><Icon name="home" /> Início</NavLink>
        <NavLink to={ROUTES.projects} className={linkClass}><Icon name="note" /> Projetos</NavLink>
        <NavLink to={ROUTES.stats} className={linkClass}><Icon name="chart" /> Estatísticas</NavLink>
        <NavLink to={ROUTES.sales} className={linkClass}><Icon name="euro" /> Vendas</NavLink>
        <NavLink to={ROUTES.domains} className={linkClass}>
          <Icon name="globe" /> <span className="flex-1">Domínios</span>
          {/* Red count of domains that expire within 30 days (or already did) */}
          {attention > 0 && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white">{attention}</span>}
        </NavLink>

        <p className="mb-2 mt-7 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Categorias</p>
        <div className="-mx-1 min-h-0 flex-1 space-y-0.5 overflow-y-auto px-1">
          {categories.data?.map((c) => (
            <NavLink key={c.id} to={ROUTES.category(c)} className={linkClass}>
              <span className={`h-2 w-2 shrink-0 rounded-full ${COLOR_STYLE[c.color].dot}`} />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">{c.companyCount}</span>
            </NavLink>
          ))}
          <button onClick={() => setCreating(true)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
            <Icon name="plus" className="h-3.5 w-3.5" /> Nova categoria
          </button>
        </div>

        <div className="space-y-0.5 border-t border-white/5 pt-3">
          <NavLink to={ROUTES.data} className={linkClass}><Icon name="database" /> Dados e cópias</NavLink>
          {isInstalledApp() && (
            <button disabled={quit.isPending} onClick={() => window.confirm('Fechar o LeadsFinder?') && quit.mutate()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50">
              <Icon name="power" /> Sair
            </button>
          )}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-8 py-9">
          <Outlet />
        </div>
      </main>

      {creating && <CategoryDialog onClose={() => setCreating(false)} />}
    </div>
  )
}

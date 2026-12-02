import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { apiFetch, isInstalledApp } from '../api/client'
import { listCategories } from '../features/crm/api'
import { CategoryDialog } from '../features/crm/CategoryDialog'
import { COLOR_STYLE } from '../features/crm/types'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`

/** App shell: sidebar with the categories on the left, the current page on the right. */
export function Layout() {
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const [creating, setCreating] = useState(false)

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
      <nav className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-surface px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">L</span>
          <span className="text-base font-semibold tracking-tight">LeadsFinder</span>
        </div>

        <NavLink to="/" end className={linkClass}>Início</NavLink>

        <p className="mb-1 mt-6 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Categorias</p>
        <div className="-mx-1 min-h-0 flex-1 space-y-0.5 overflow-y-auto px-1">
          {categories.data?.map((c) => (
            <NavLink key={c.id} to={`/c/${c.id}`} className={linkClass}>
              <span className={`h-2 w-2 shrink-0 rounded-full ${COLOR_STYLE[c.color].dot}`} />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <span className="text-xs font-normal text-slate-400">{c.companyCount}</span>
            </NavLink>
          ))}
          <button onClick={() => setCreating(true)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">
            <span className="flex h-2 w-2 shrink-0 justify-center text-base leading-none">+</span> Nova categoria
          </button>
        </div>

        <div className="space-y-0.5 border-t border-slate-100 pt-3">
          <NavLink to="/dados" className={linkClass}>Dados e cópias</NavLink>
          {isInstalledApp() && (
            <button disabled={quit.isPending} onClick={() => window.confirm('Fechar o LeadsFinder?') && quit.mutate()}
              className="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50">
              Sair
            </button>
          )}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-8">
          <Outlet />
        </div>
      </main>

      {creating && <CategoryDialog onClose={() => setCreating(false)} />}
    </div>
  )
}

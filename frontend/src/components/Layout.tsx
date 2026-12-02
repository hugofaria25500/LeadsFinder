import { useMutation } from '@tanstack/react-query'
import { NavLink, Outlet } from 'react-router-dom'
import { apiFetch, isBrowserMode } from '../api/client'

// Sidebar entries.
const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
  { to: '/search', label: 'Find leads' },
  { to: '/pipeline', label: 'Pipeline' },
  { to: '/map', label: 'Map' },
  { to: '/settings', label: 'Settings' },
]

/** App shell: fixed sidebar on the left, the current page (<Outlet />) on the right. */
export function Layout() {
  // Browser mode has no window to close, so the app offers its own Quit button that stops the local server.
  const quit = useMutation({ mutationFn: () => apiFetch<void>('/api/shutdown', { method: 'POST' }) })

  if (quit.isSuccess) {
    return (
      <div className="flex h-screen items-center justify-center text-center">
        <div>
          <h1 className="text-xl font-semibold">LeadsFinder has stopped</h1>
          <p className="mt-2 text-sm text-slate-600">You can close this tab. Open LeadsFinder again from its shortcut.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen">
      <nav className="flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white p-4">
        <h1 className="mb-6 text-lg font-bold">LeadsFinder</h1>
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `block rounded px-3 py-2 text-sm ${isActive ? 'bg-slate-900 text-white' : 'hover:bg-slate-100'}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
        {isBrowserMode() && (
          <button
            className="mt-auto rounded border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 disabled:opacity-50"
            disabled={quit.isPending}
            onClick={() => window.confirm('Quit LeadsFinder?') && quit.mutate()}
          >
            Quit LeadsFinder
          </button>
        )}
      </nav>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}

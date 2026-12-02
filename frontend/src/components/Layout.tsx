import { NavLink, Outlet } from 'react-router-dom'

// Sidebar entries. Later steps add Leads, Pipeline, Search and Map here.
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
  return (
    <div className="flex h-screen">
      <nav className="w-56 shrink-0 border-r border-slate-200 bg-white p-4">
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
      </nav>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}

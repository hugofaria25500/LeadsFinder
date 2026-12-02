import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// HashRouter (#/route) works when Electron loads the app from a file:// URL, unlike BrowserRouter.
import { HashRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { captureTokenFromUrl } from './api/session'
import { Layout } from './components/Layout'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { LeadFormPage } from './features/leads/LeadFormPage'
import { KanbanPage } from './features/leads/KanbanPage'
import { MapPage } from './features/map/MapPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { LeadsPage } from './features/leads/LeadsPage'
import { SearchPage } from './features/search/SearchPage'

// Browser mode: grab the secret token from the address before the router starts.
captureTokenFromUrl()

// One shared cache for all server data.
const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/pipeline" element={<KanbanPage />} />
            <Route path="/leads/new" element={<LeadFormPage />} />
            <Route path="/leads/:id" element={<LeadFormPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  </StrictMode>,
)

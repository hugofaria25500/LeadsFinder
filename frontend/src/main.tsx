import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// HashRouter keeps the route after "#", so the backend only ever has to serve index.html.
import { HashRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { captureTokenFromUrl } from './api/session'
import { Layout } from './components/Layout'
import { ROUTES } from './routes'
import { CategoryPage } from './features/crm/CategoryPage'
import { HomePage } from './features/crm/HomePage'
import { DataPage } from './features/data/DataPage'
import { InspirationPage } from './features/inspiration/InspirationPage'

// Grab the secret token from the address before the router starts.
captureTokenFromUrl()

// One shared cache for all server data.
const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.categoryPattern} element={<CategoryPage />} />
            <Route path={ROUTES.inspiration} element={<InspirationPage />} />
            <Route path={ROUTES.data} element={<DataPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  </StrictMode>,
)

// Every address of the app in one place, so links and routes can never drift apart.
// The app uses a hash router, so the full address looks like http://127.0.0.1:47821/#/categorias/3?lead=12
export const ROUTES = {
  home: '/',
  /** Pattern for <Route path>. */
  categoryPattern: '/categorias/:id',
  /** A category page; add `?lead=12` to open that lead, or `?lead=nova` for the "new lead" form. */
  category: (id: number) => `/categorias/${id}`,
  data: '/dados-e-copias',
} as const

// Every address of the app in one place, so links and routes can never drift apart.
// The app uses a hash router, so the full address looks like http://127.0.0.1:47821/#/categorias/clinicas-3?lead=12

/** "Clínicas Dentárias" -> "clinicas-dentarias": lower case, no accents, only letters/digits separated by dashes. */
export function slugify(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // drop the accent marks left by NFD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'categoria'
}

export const ROUTES = {
  home: '/',
  /** Pattern for <Route path>. */
  categoryPattern: '/categorias/:slug',
  /**
   * A category page: readable name + id ("clinicas-3"). The id is what finds the category, so renaming a category
   * never breaks old links; the name part is only for people. Add `?lead=12` to open a lead, `?lead=nova` for a new one.
   */
  category: (c: { id: number; name: string }) => `/categorias/${slugify(c.name)}-${c.id}`,
  stats: '/estatisticas',
  sales: '/vendas',
  domains: '/dominios',
  projects: '/projetos',
  data: '/dados-e-copias',
} as const

/** "clinicas-3" -> 3 (NaN when the address has no id). */
export const categoryIdFromSlug = (slug: string | undefined): number => Number(/(\d+)$/.exec(slug ?? '')?.[1])

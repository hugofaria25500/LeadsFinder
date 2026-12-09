import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Button, Card, EmptyState, PageHeader, fieldClass } from '../../components/ui'
import { InspirationSection } from '../inspiration/InspirationSection'
import { ROUTES, categoryIdFromSlug } from '../../routes'
import { changeStatus, deleteCategory, listCategories, listCompanies } from './api'
import { CategoryDialog } from './CategoryDialog'
import { CompanyDrawer } from './CompanyDrawer'
import { formatDate, formatPhone, initials, isOverdue } from './format'
import { StatusSelect } from './StatusSelect'
import { COLOR_STYLE, NEXT_ACTION_LABEL, STATUSES, STATUS_DOT, STATUS_LABEL, avatarColor, potentialStyle, type Company, type Status } from './types'

const SORTS = [
  // Same-day leads are always listed by location A-Z (done by the server); editing a lead never moves it.
  { value: 'leadDate', label: 'Criação (nova → antiga) + localização', desc: true },
  { value: 'leadDate', label: 'Criação (antiga → nova) + localização', desc: false },
  { value: 'potential', label: 'Maior potencial', desc: true },
  { value: 'name', label: 'Empresa (A-Z)', desc: false },
  { value: 'nextFollowUp', label: 'Próximo contacto', desc: false },
]

/** One category: its leads in a table, with filters, and a drawer to add/edit. */
export function CategoryPage() {
  const slug = useParams().slug
  const categoryId = categoryIdFromSlug(slug)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // The open drawer lives in the URL (?lead=12 or ?lead=nova), so reload/back keep working.
  const [params, setParams] = useSearchParams()
  const open = params.get('lead')
  const target = open === 'nova' ? 'new' : open && Number(open) ? Number(open) : null
  // Two tabs per category: the leads (default) and the inspiration gallery (?tab=inspiracao).
  const tab = params.get('tab') === 'inspiracao' ? 'inspiracao' : 'leads'
  const setTab = (t: 'leads' | 'inspiracao') => setParams(t === 'leads' ? {} : { tab: t }, { replace: true })
  const setOpen = (value: string | null) => setParams(value ? { lead: value } : {}, { replace: true })

  // Filters
  const [search, setSearch] = useState('')
  const q = useDeferredValue(search) // do not hit the server on every keystroke
  const [sortIndex, setSortIndex] = useState(0)
  const [stage, setStage] = useState<Status | 'ALL'>('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [dueOnly, setDueOnly] = useState(false)
  const [editing, setEditing] = useState(false)
  const filtering = search !== '' || from !== '' || to !== '' || dueOnly || stage !== 'ALL'
  const clearFilters = () => { setSearch(''); setFrom(''); setTo(''); setDueOnly(false); setStage('ALL') }

  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const category = categories.data?.find((c) => c.id === categoryId)
  const sort = SORTS[sortIndex]
  const companies = useQuery({
    queryKey: ['companies', categoryId, q, sort.value, sort.desc, from, to, dueOnly],
    queryFn: () => listCompanies({ categoryId, q, sort: sort.value, desc: sort.desc, from, to, dueOnly }),
  })

  const refreshAll = () => {
    for (const key of ['companies', 'categories', 'dashboard', 'company']) queryClient.invalidateQueries({ queryKey: [key] })
  }
  const move = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Status }) => changeStatus(id, status),
    onSuccess: refreshAll,
  })
  const remove = useMutation({
    mutationFn: () => deleteCategory(categoryId),
    onSuccess: () => { queryClient.invalidateQueries(); navigate(ROUTES.home) },
  })

  // If the category was renamed, an old link still works; show the current name in the address bar.
  const canonical = category ? ROUTES.category(category) : null
  useEffect(() => {
    if (canonical && canonical !== `/categorias/${slug}`) navigate({ pathname: canonical, search: params.toString() }, { replace: true })
  }, [canonical, slug, navigate, params])

  if (categories.isSuccess && !category) {
    return <EmptyState title="Categoria não encontrada" text="Pode ter sido apagada." />
  }
  if (!category) return null

  // The server applies search/date/due filters; the stage chips filter what it returned.
  const all = companies.data?.items ?? []
  const countOf = (s: Status) => all.filter((c) => c.status === s).length
  const visible = stage === 'ALL' ? all : all.filter((c) => c.status === stage)

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className={`h-3.5 w-3.5 rounded-full ${COLOR_STYLE[category.color].dot}`} />
            {category.name}
          </span>
        }
        subtitle={`${category.companyCount} ${category.companyCount === 1 ? 'lead' : 'leads'} · ${category.openCount} em aberto`}
        actions={
          <>
            <Button variant="edit" onClick={() => setEditing(true)}><Icon name="edit" /> Editar</Button>
            <Button variant="danger"
              onClick={() => window.confirm(`Apagar "${category.name}" e todas as suas leads?`) && remove.mutate()}>
              <Icon name="trash" /> Apagar
            </Button>
            {tab === 'leads' && <Button variant="primary" onClick={() => setOpen('nova')}><Icon name="plus" /> Nova lead</Button>}
          </>
        }
      />

      <div className="mb-5 flex gap-1 border-b border-white/5">
        {([['leads', 'Leads', 'user'], ['inspiracao', 'Inspiração', 'image']] as const).map(([key, label, icon]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === key ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>
            <Icon name={icon} className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'inspiracao' ? <InspirationSection categoryId={categoryId} /> : (<>
      {/* Filters: search, lead date range, "to contact" toggle, sorting */}
      <Card className="mb-4 flex flex-wrap items-end gap-x-4 gap-y-3 p-4">
        <div className="relative min-w-[16rem] flex-1">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className={`${fieldClass} pl-10`} placeholder="Pesquisar empresa, contacto, telefone, localização..." value={search}
            aria-label="Pesquisar" onChange={(e) => setSearch(e.target.value)} />
        </div>
        <label className="text-xs text-slate-500">
          Data de
          <input type="date" className={`${fieldClass} mt-1 w-40`} value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-xs text-slate-500">
          até
          <input type="date" className={`${fieldClass} mt-1 w-40`} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label className="text-xs text-slate-500">
          Ordenar por
          <select className={`${fieldClass} mt-1 w-56`} value={sortIndex} onChange={(e) => setSortIndex(Number(e.target.value))}>
            {SORTS.map((s, i) => <option key={i} value={i}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" aria-pressed={dueOnly} onClick={() => setDueOnly(!dueOnly)}
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ring-1 ring-inset transition ${
            dueOnly ? 'bg-amber-50 text-amber-700 ring-amber-500/40' : 'bg-slate-50 text-slate-600 ring-slate-300 hover:ring-slate-400'}`}>
          <Icon name="clock" /> Para contactar
        </button>
        {filtering && (
          <button type="button" onClick={clearFilters} className="pb-2.5 text-sm text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">
            Limpar filtros
          </button>
        )}
      </Card>

      {/* Stage chips with counts */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip active={stage === 'ALL'} onClick={() => setStage('ALL')}>Todas <Count>{all.length}</Count></Chip>
        {STATUSES.map((s) => (
          <Chip key={s} active={stage === s} onClick={() => setStage(s)}>
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[s]}`} />
            {STATUS_LABEL[s]} <Count>{countOf(s)}</Count>
          </Chip>
        ))}
      </div>

      {companies.isError && <p className="text-sm text-rose-500">Não foi possível carregar as leads.</p>}
      {move.isError && <p role="alert" className="mb-3 text-sm text-rose-500">Não foi possível alterar o estado. Reinicia a app e tenta outra vez.</p>}

      {companies.isSuccess && all.length === 0 && !filtering && (
        <EmptyState title="Ainda sem leads" text="Adiciona a primeira lead desta categoria e acompanha-a até ao fecho."
          action={<Button variant="primary" onClick={() => setOpen('nova')}><Icon name="plus" /> Nova lead</Button>} />
      )}

      {(all.length > 0 || filtering) && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="border-b border-white/5 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Empresa</th>
                  <th className="px-3 py-3.5 font-medium">Telefone</th>
                  <th className="px-3 py-3.5 text-center font-medium">Site</th>
                  <th className="px-3 py-3.5 font-medium">Localização</th>
                  <th className="px-3 py-3.5 text-center font-medium">Potencial</th>
                  <th className="px-3 py-3.5 font-medium">Estado</th>
                  <th className="px-3 py-3.5 font-medium">Próxima ação</th>
                  <th className="px-3 py-3.5 font-medium">Criada em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visible.map((c) => (
                  <Row key={c.id} lead={c} onOpen={() => setOpen(String(c.id))}
                    onStatus={(status) => move.mutate({ id: c.id, status })} />
                ))}
                {visible.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-400">Nenhuma lead corresponde aos filtros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {companies.data && companies.data.total > companies.data.items.length && (
        <p className="mt-3 text-xs text-slate-400">A mostrar as primeiras {companies.data.items.length} de {companies.data.total}. Usa os filtros para afinar.</p>
      )}
      </>)}

      {target !== null && <CompanyDrawer target={target} categoryId={categoryId} onClose={() => setOpen(null)} />}
      {editing && <CategoryDialog existing={category} onClose={() => setEditing(false)} />}
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
        active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/40' : 'bg-surface text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900'}`}>
      {children}
    </button>
  )
}

const Count = ({ children }: { children: ReactNode }) => <span className="opacity-60">{children}</span>

/** Link that opens without also opening the row's drawer. */
const linkClass = 'block max-w-[14rem] truncate text-slate-600 transition hover:text-indigo-700 hover:underline'
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()
const dash = <span className="text-slate-300">—</span>

function Row({ lead: c, onOpen, onStatus }: { lead: Company; onOpen: () => void; onStatus: (s: Status) => void }) {
  return (
    <tr className="group cursor-pointer transition hover:bg-slate-100" onClick={onOpen}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${COLOR_STYLE[avatarColor(c.name)].soft}`}>
            {initials(c.name)}
          </span>
          {/* The contact person sits under the name, so it needs no column of its own. */}
          <span className="min-w-0">
            <span className="block max-w-[16rem] truncate font-medium text-slate-900">{c.name}</span>
            {c.contactName && <span className="block max-w-[16rem] truncate text-xs text-slate-500">{c.contactName}</span>}
          </span>
        </div>
      </td>
      <td className="px-3 py-3">
        {c.phone ? <a href={`tel:${c.phone.replace(/\s/g, '')}`} onClick={stop} className={`${linkClass} whitespace-nowrap`}>{formatPhone(c.phone)}</a> : dash}
      </td>
      {/* Green dot = the lead has a website filled in, red = none (the address itself is in the form). */}
      <td className="px-3 py-3 text-center">
        <span role="img" aria-label={c.website ? 'Tem site' : 'Sem site'} title={c.website ? 'Tem site' : 'Sem site'}
          className={`inline-block h-2.5 w-2.5 rounded-full ${c.website ? 'bg-emerald-400' : 'bg-rose-500'}`} />
      </td>
      <td className="px-3 py-3 text-slate-600"><span className="block max-w-[10rem] truncate">{c.location ?? dash}</span></td>
      <td className="px-3 py-3 text-center">
        {c.potential == null ? dash : (
          <span className={`inline-block min-w-[3rem] rounded-full px-2.5 py-1 text-xs font-semibold ${potentialStyle(c.potential)}`}>{c.potential}/10</span>
        )}
      </td>
      <td className="px-3 py-3"><StatusSelect value={c.status} onChange={onStatus} /></td>
      {/* The next contact date still exists in the lead form; it shows here (red when overdue) under the action. */}
      <td className="px-3 py-3 text-slate-600">
        <span className="block whitespace-nowrap">{c.nextAction ? NEXT_ACTION_LABEL[c.nextAction] : dash}</span>
        {c.nextFollowUp && (
          <span className={`block whitespace-nowrap text-xs ${isOverdue(c.nextFollowUp) ? 'font-medium text-rose-500' : 'text-slate-500'}`}>
            {formatDate(c.nextFollowUp)}
          </span>
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-slate-600">{formatDate(c.leadDate)}</td>
    </tr>
  )
}

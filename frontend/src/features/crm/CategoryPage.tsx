import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, Card, EmptyState, PageHeader, fieldClass } from '../../components/ui'
import { changeStatus, deleteCategory, listCategories, listCompanies } from './api'
import { CategoryDialog } from './CategoryDialog'
import { CompanyDrawer } from './CompanyDrawer'
import { formatDate, formatEuro, isOverdue } from './format'
import { StatusSelect } from './StatusSelect'
import { COLOR_STYLE, STATUSES, STATUS_LABEL, type Company, type Status } from './types'

const SORTS = [
  { value: 'updatedAt', label: 'Mais recentes', desc: true },
  { value: 'name', label: 'Nome (A-Z)', desc: false },
  { value: 'value', label: 'Maior valor', desc: true },
  { value: 'nextFollowUp', label: 'Próximo contacto', desc: false },
]

/** One category: its companies in a table, filtered by stage, with a drawer to add/edit. */
export function CategoryPage() {
  const categoryId = Number(useParams().id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // The open drawer lives in the URL (?empresa=12 or ?empresa=nova), so reload/back keep working.
  const [params, setParams] = useSearchParams()
  const open = params.get('empresa')
  const target = open === 'nova' ? 'new' : open && Number(open) ? Number(open) : null
  const setOpen = (value: string | null) => setParams(value ? { empresa: value } : {}, { replace: true })

  const [search, setSearch] = useState('')
  const q = useDeferredValue(search) // do not hit the server on every keystroke
  const [sortIndex, setSortIndex] = useState(0)
  const [stage, setStage] = useState<Status | 'ALL'>('ALL')
  const [editing, setEditing] = useState(false)

  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const category = categories.data?.find((c) => c.id === categoryId)
  const sort = SORTS[sortIndex]
  const companies = useQuery({
    queryKey: ['companies', categoryId, q, sort.value, sort.desc],
    queryFn: () => listCompanies({ categoryId, q, sort: sort.value, desc: sort.desc }),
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
    onSuccess: () => { queryClient.invalidateQueries(); navigate('/') },
  })

  if (categories.isSuccess && !category) {
    return <EmptyState title="Categoria não encontrada" text="Pode ter sido apagada." />
  }
  if (!category) return null

  const all = companies.data?.items ?? []
  const countOf = (s: Status) => all.filter((c) => c.status === s).length
  const visible = stage === 'ALL' ? all : all.filter((c) => c.status === stage)

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${COLOR_STYLE[category.color].dot}`} />
            {category.name}
          </span>
        }
        subtitle={`${category.companyCount} ${category.companyCount === 1 ? "empresa" : "empresas"} · ${category.openCount} em aberto`}
        actions={
          <>
            <Button variant="ghost" onClick={() => setEditing(true)}>Editar</Button>
            <Button variant="ghost" className="text-rose-600 hover:bg-rose-50"
              onClick={() => window.confirm(`Apagar "${category.name}" e todas as suas empresas?`) && remove.mutate()}>
              Apagar
            </Button>
            <Button variant="primary" onClick={() => setOpen('nova')}>+ Adicionar empresa</Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input className={`${fieldClass} max-w-xs`} placeholder="Pesquisar empresa, contacto..." value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <select className={`${fieldClass} max-w-[11rem]`} value={sortIndex} onChange={(e) => setSortIndex(Number(e.target.value))}>
          {SORTS.map((s, i) => <option key={s.value} value={i}>{s.label}</option>)}
        </select>
      </div>

      {/* Stage filter chips with counts */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip active={stage === 'ALL'} onClick={() => setStage('ALL')}>Todas {all.length}</Chip>
        {STATUSES.map((s) => (
          <Chip key={s} active={stage === s} onClick={() => setStage(s)}>{STATUS_LABEL[s]} {countOf(s)}</Chip>
        ))}
      </div>

      {companies.isError && <p className="text-sm text-rose-600">Não foi possível carregar as empresas.</p>}

      {companies.isSuccess && all.length === 0 && !q && (
        <EmptyState title="Ainda sem empresas" text="Adiciona a primeira empresa desta categoria e acompanha a oportunidade."
          action={<Button variant="primary" onClick={() => setOpen('nova')}>+ Adicionar empresa</Button>} />
      )}

      {(all.length > 0 || q) && (
        <Card className="overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Empresa</th>
                <th className="px-4 py-3 font-medium">Oportunidade</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Próximo contacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((c) => <Row key={c.id} company={c} onOpen={() => setOpen(String(c.id))}
                onStatus={(status) => move.mutate({ id: c.id, status })} />)}
              {visible.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Nenhuma empresa corresponde ao filtro.</td></tr>
              )}
            </tbody>
          </table>
        </Card>
      )}
      {companies.data && companies.data.total > companies.data.items.length && (
        <p className="mt-3 text-xs text-slate-400">A mostrar as primeiras {companies.data.items.length} de {companies.data.total}. Usa a pesquisa para afinar.</p>
      )}

      {target !== null && <CompanyDrawer target={target} categoryId={categoryId} onClose={() => setOpen(null)} />}
      {editing && <CategoryDialog existing={category} onClose={() => setEditing(false)} />}
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-medium transition ${active ? 'bg-indigo-600 text-white' : 'bg-surface text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
      {children}
    </button>
  )
}

function Row({ company: c, onOpen, onStatus }: { company: Company; onOpen: () => void; onStatus: (s: Status) => void }) {
  return (
    <tr className="cursor-pointer hover:bg-slate-50" onClick={onOpen}>
      <td className="px-4 py-3">
        <p className="font-medium text-slate-900">{c.name}</p>
        {c.contactName && <p className="text-xs text-slate-500">{c.contactName}</p>}
      </td>
      <td className="px-4 py-3 text-slate-600">
        {c.opportunity ?? <span className="text-slate-300">—</span>}
        {c.value != null && <span className="ml-2 font-medium text-slate-900">{formatEuro(c.value)}</span>}
      </td>
      <td className="px-4 py-3"><StatusSelect value={c.status} onChange={onStatus} /></td>
      <td className={`px-4 py-3 ${isOverdue(c.nextFollowUp) ? 'font-medium text-rose-600' : 'text-slate-600'}`}>
        {c.nextFollowUp ? formatDate(c.nextFollowUp) : <span className="text-slate-300">—</span>}
      </td>
    </tr>
  )
}

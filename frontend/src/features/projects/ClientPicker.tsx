import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Field, fieldClass } from '../../components/ui'
import { listCategories, listCompanies } from '../crm/api'
import { STATUS_LABEL } from '../crm/types'

/** Choose a client in two steps: first the category, then one of its leads. */
export function ClientPicker({ categoryId: initialCategory, companyId, onChange }: {
  categoryId: number | null
  companyId: number | null
  onChange: (companyId: number | null, companyName: string) => void
}) {
  const [categoryId, setCategoryId] = useState(initialCategory)
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const leads = useQuery({
    queryKey: ['companies', 'picker', categoryId],
    queryFn: () => listCompanies({ categoryId: categoryId!, q: '', sort: 'name', desc: false, from: '', to: '', dueOnly: false }),
    enabled: categoryId != null,
  })
  const list = leads.data?.items ?? []

  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Categoria" required>
        <select className={fieldClass} value={categoryId ?? ''} onChange={(e) => {
          setCategoryId(e.target.value === '' ? null : Number(e.target.value))
          onChange(null, '') // the previous lead belongs to another category
        }}>
          <option value="">Escolhe…</option>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Cliente" required>
        <select className={fieldClass} value={companyId ?? ''} disabled={categoryId == null} onChange={(e) => {
          const lead = list.find((l) => l.id === Number(e.target.value))
          onChange(lead?.id ?? null, lead?.name ?? '')
        }}>
          <option value="">{leads.isSuccess && list.length === 0 ? 'Categoria sem leads' : 'Escolhe…'}</option>
          {list.map((l) => <option key={l.id} value={l.id}>{l.name} ({STATUS_LABEL[l.status]})</option>)}
        </select>
      </Field>
    </div>
  )
}

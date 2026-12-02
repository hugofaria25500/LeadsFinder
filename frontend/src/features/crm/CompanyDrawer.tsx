import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button, Drawer, Field, fieldClass } from '../../components/ui'
import { addNote, deleteCompany, deleteNote, getCompany, listCategories, listNotes, saveCompany } from './api'
import { formatDateTime } from './format'
import { companyFormSchema, type CompanyFormInput, type CompanyFormValues } from './schema'
import { STATUSES, STATUS_LABEL } from './types'

interface Props {
  /** A company id to edit, or "new" to create one. */
  target: number | 'new'
  /** Category pre-selected for new companies. */
  categoryId: number
  onClose: () => void
}

/** Slide-over panel to add or edit a company, with its notes timeline underneath. */
export function CompanyDrawer({ target, categoryId, onClose }: Props) {
  const companyId = target === 'new' ? null : target
  const queryClient = useQueryClient()

  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const existing = useQuery({ queryKey: ['company', companyId], queryFn: () => getCompany(companyId!), enabled: companyId !== null })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CompanyFormInput, unknown, CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      categoryId: String(categoryId), name: '', contactName: '', phone: '', email: '', website: '',
      opportunity: '', value: '', status: 'NEW', nextFollowUp: '',
    },
  })

  // Fill the form once when the company arrives. Depending on the id only means a background
  // refetch can never overwrite what you are typing.
  const loadedId = existing.data?.id
  useEffect(() => {
    const c = existing.data
    if (!c) return
    reset({
      categoryId: String(c.categoryId), name: c.name, contactName: c.contactName ?? '', phone: c.phone ?? '',
      email: c.email ?? '', website: c.website ?? '', opportunity: c.opportunity ?? '',
      value: c.value == null ? '' : String(c.value), status: c.status, nextFollowUp: c.nextFollowUp ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedId, reset])

  // After any change, refresh everything that shows companies.
  const refresh = () => {
    for (const key of ['companies', 'categories', 'dashboard', 'company']) queryClient.invalidateQueries({ queryKey: [key] })
  }
  const save = useMutation({
    mutationFn: (values: CompanyFormValues) => saveCompany(companyId, values),
    onSuccess: () => { refresh(); onClose() },
  })
  const remove = useMutation({
    mutationFn: () => deleteCompany(companyId!),
    onSuccess: () => { refresh(); onClose() },
  })

  return (
    <Drawer title={companyId ? 'Empresa' : 'Nova empresa'} onClose={onClose}>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4">
        <Field label="Empresa *" error={errors.name?.message}>
          <input autoFocus={!companyId} className={fieldClass} placeholder="Nome da empresa" {...register('name')} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Pessoa de contacto" error={errors.contactName?.message}>
            <input className={fieldClass} {...register('contactName')} />
          </Field>
          <Field label="Telefone" error={errors.phone?.message}>
            <input className={fieldClass} {...register('phone')} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input className={fieldClass} {...register('email')} />
          </Field>
          <Field label="Website" error={errors.website?.message}>
            <input className={fieldClass} placeholder="exemplo.pt" {...register('website')} />
          </Field>
        </div>

        <Field label="Oportunidade (o que queres vender)" error={errors.opportunity?.message}>
          <input className={fieldClass} placeholder="Ex: Site novo + marcações online" {...register('opportunity')} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Valor estimado (€)" error={errors.value?.message}>
            <input inputMode="numeric" className={fieldClass} placeholder="1500" {...register('value')} />
          </Field>
          <Field label="Próximo contacto" error={errors.nextFollowUp?.message}>
            <input type="date" className={fieldClass} {...register('nextFollowUp')} />
          </Field>
          <Field label="Estado">
            <select className={fieldClass} {...register('status')}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </Field>
          <Field label="Categoria">
            <select className={fieldClass} {...register('categoryId')}>
              {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar. Confirma os campos.</p>}

        <div className="flex items-center gap-2 pt-2">
          <Button type="submit" variant="primary" disabled={save.isPending}>Guardar</Button>
          <Button type="button" onClick={onClose}>Cancelar</Button>
          {companyId && (
            <Button type="button" variant="danger" className="ml-auto" disabled={remove.isPending}
              onClick={() => window.confirm('Apagar esta empresa e as suas notas?') && remove.mutate()}>
              Apagar
            </Button>
          )}
        </div>
      </form>

      {companyId && <Timeline companyId={companyId} />}
    </Drawer>
  )
}

/** Notes you write plus automatic "status changed" lines, newest first. */
function Timeline({ companyId }: { companyId: number }) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const notes = useQuery({ queryKey: ['notes', companyId], queryFn: () => listNotes(companyId) })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notes', companyId] })
  const add = useMutation({ mutationFn: () => addNote(companyId, text.trim()), onSuccess: () => { setText(''); refresh() } })
  const remove = useMutation({ mutationFn: (noteId: number) => deleteNote(companyId, noteId), onSuccess: refresh })

  return (
    <section className="mt-8 border-t border-slate-200 pt-6">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">Notas e histórico</h3>
      <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) add.mutate() }}>
        <input className={fieldClass} placeholder="Escreve uma nota..." maxLength={2000} value={text}
          onChange={(e) => setText(e.target.value)} />
        <Button type="submit" variant="primary" disabled={!text.trim() || add.isPending}>Adicionar</Button>
      </form>

      <ul className="space-y-2">
        {notes.data?.map((n) => (
          <li key={n.id} className={`rounded-lg px-3 py-2 text-sm ${n.automatic ? 'bg-slate-50 text-slate-500' : 'bg-surface ring-1 ring-slate-200'}`}>
            {/* Rendered as plain text: React escapes it, so notes can never inject HTML. */}
            <p className="whitespace-pre-wrap">{n.content}</p>
            <p className="mt-1 flex justify-between text-xs text-slate-400">
              {formatDateTime(n.createdAt)}
              {!n.automatic && (
                <button className="text-slate-400 hover:text-rose-600" onClick={() => remove.mutate(n.id)}>Apagar</button>
              )}
            </p>
          </li>
        ))}
        {notes.data?.length === 0 && <li className="text-sm text-slate-400">Ainda sem notas.</li>}
      </ul>
    </section>
  )
}

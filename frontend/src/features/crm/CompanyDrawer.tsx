import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Button, Drawer, Field, fieldClass } from '../../components/ui'
import { addNote, clearNotes, deleteCompany, deleteNote, getCompany, listCategories, listNotes, saveCompany } from './api'
import { formatDateTime, formatPhone, todayIso } from './format'
import { companyFormSchema, type CompanyFormInput, type CompanyFormValues } from './schema'
import { NEXT_ACTIONS, NEXT_ACTION_HINT, NEXT_ACTION_LABEL, STATUSES, STATUS_HINT, STATUS_LABEL, type NextAction, describeNote, potentialStyle } from './types'
import { Icon, type IconName } from '../../components/icons'

interface Props {
  /** A lead id to edit, or "new" to create one. */
  target: number | 'new'
  /** Category pre-selected for new leads. */
  categoryId: number
  onClose: () => void
}

/** Slide-over panel to add or edit a lead, with its history underneath. */
export function CompanyDrawer({ target, categoryId, onClose }: Props) {
  const companyId = target === 'new' ? null : target
  const queryClient = useQueryClient()

  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const existing = useQuery({ queryKey: ['company', companyId], queryFn: () => getCompany(companyId!), enabled: companyId !== null })

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, submitCount } } = useForm<CompanyFormInput, unknown, CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      categoryId: String(categoryId), name: '', contactName: '', phone: '', email: '', website: '', location: '', potential: '', saleValue: '',
      notes: '', leadDate: todayIso(), status: 'NEW', nextAction: '', nextFollowUp: '', // new leads start dated today
    },
  })

  // Fill the form once, with data fetched AFTER the drawer opened: a cached copy from an earlier visit may be
  // outdated (e.g. the status was changed in the list). Later background refetches never overwrite what you type.
  const loadedId = existing.data?.id
  const fresh = existing.isFetchedAfterMount
  useEffect(() => {
    const c = existing.data
    if (!c || !fresh) return
    reset({
      categoryId: String(c.categoryId), name: c.name, contactName: c.contactName ?? '', phone: formatPhone(c.phone ?? ''),
      email: c.email ?? '', website: c.website ?? '', location: c.location ?? '', potential: c.potential == null ? '' : String(c.potential),
      saleValue: c.saleValue == null ? '' : String(c.saleValue).replace('.', ','), notes: c.notes ?? '',
      leadDate: c.leadDate, status: c.status, nextAction: c.nextAction ?? '', nextFollowUp: c.nextFollowUp ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedId, fresh, reset])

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

  // What is missing, listed under the form after a failed save attempt (each message only once).
  const problems = submitCount > 0 ? [...new Set(Object.values(errors).map((e) => e?.message).filter(Boolean))] : []

  return (
    <Drawer title={companyId ? 'Lead' : 'Nova lead'} onClose={onClose}
      subtitle={companyId ? existing.data?.name : 'Preenche os dados mínimos para a guardar.'}>
      <form noValidate onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-6">
        <Section icon="inbox" title="Lead">
          <Field label="Empresa" required error={errors.name?.message}>
            <input autoFocus={!companyId} className={fieldClass} placeholder="Nome da empresa" {...register('name')} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Categoria" required error={errors.categoryId?.message}>
              <select className={fieldClass} {...register('categoryId')}>
                {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Data da lead" required error={errors.leadDate?.message}>
              <input type="date" className={fieldClass} {...register('leadDate')} />
            </Field>
          </div>
        </Section>

        <Section icon="user" title="Contacto" hint="Indica pelo menos um telefone ou um email.">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Pessoa de contacto" error={errors.contactName?.message}>
              <input className={fieldClass} {...register('contactName')} />
            </Field>
            <Field label="Telefone" error={errors.phone?.message}>
              <input inputMode="tel" className={fieldClass} placeholder="912 345 678" {...register('phone', { onChange: (e) => setValue('phone', formatPhone(e.target.value)) })} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input inputMode="email" className={fieldClass} placeholder="nome@empresa.pt" {...register('email')} />
            </Field>
            <Field label="Website" error={errors.website?.message}>
              <input className={fieldClass} placeholder="exemplo.pt" {...register('website')} />
            </Field>
          </div>
          <Field label="Localização" error={errors.location?.message}>
            <input className={fieldClass} placeholder="Ex: Porto, Rua de Santa Catarina 10" {...register('location')} />
          </Field>
        </Section>

        <Section icon="calendar" title="Acompanhamento">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Estado">
              <select className={fieldClass} {...register('status')}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500">{STATUS_HINT[watch('status')]}</p>
            </Field>
            <Field label="Próxima ação">
              <select className={fieldClass} {...register('nextAction')}>
                <option value="">—</option>
                {NEXT_ACTIONS.map((a) => <option key={a} value={a}>{NEXT_ACTION_LABEL[a]}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500">{watch('nextAction') ? NEXT_ACTION_HINT[watch('nextAction') as NextAction] : 'O que vais fazer a seguir.'}</p>
            </Field>
          </div>
          <Field label="Próximo contacto" error={errors.nextFollowUp?.message}>
            <input type="date" className={fieldClass} {...register('nextFollowUp')} />
          </Field>
          {/* Only a won lead has something to report: how much it was sold for. */}
          {watch('status') === 'WON' && (
            <Field label="Valor da venda (€)" error={errors.saleValue?.message}>
              <input inputMode="decimal" className={fieldClass} placeholder="Ex: 1500" maxLength={12} {...register('saleValue')} />
            </Field>
          )}
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">Potencial (a tua avaliação, 0 a 10)</span>
            <PotentialPicker value={watch('potential')} onChange={(v) => setValue('potential', v, { shouldDirty: true })} />
          </div>
          <Field label="Notas" error={errors.notes?.message}>
            <textarea rows={3} maxLength={2000} className={`${fieldClass} resize-y`}
              placeholder="Ex: Site desatualizado, quer marcações online..." {...register('notes')} />
          </Field>
        </Section>

        {/* Error box under the form: says exactly what is missing */}
        {problems.length > 0 && (
          <div role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-500/30">
            <p className="flex items-center gap-2 font-medium"><Icon name="alert" /> Falta preencher para guardar:</p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-9">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        )}
        {save.isError && (
          <div role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-500/30">
            Não foi possível guardar. Confirma os campos e tenta outra vez.
          </div>
        )}

        <div className="flex items-center gap-2 border-t border-slate-200 pt-5">
          <Button type="submit" variant="primary" disabled={save.isPending}>Guardar</Button>
          <Button type="button" onClick={onClose}>Cancelar</Button>
          {companyId && (
            <Button type="button" variant="danger" className="ml-auto" disabled={remove.isPending}
              onClick={() => window.confirm('Apagar esta lead e o seu histórico?') && remove.mutate()}>
              <Icon name="trash" /> Apagar
            </Button>
          )}
        </div>
      </form>

      {companyId && <Timeline companyId={companyId} />}
    </Drawer>
  )
}

/** Eleven buttons, 0 to 10. Click the chosen one again to clear the rating. */
function PotentialPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Potencial">
      {Array.from({ length: 11 }, (_, n) => {
        const selected = value === String(n)
        return (
          <button key={n} type="button" aria-pressed={selected} onClick={() => onChange(selected ? '' : String(n))}
            className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
              selected ? potentialStyle(n) : 'bg-slate-50 text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-slate-400'}`}>
            {n}
          </button>
        )
      })}
    </div>
  )
}

/** A titled group of fields inside the form. */
function Section({ icon, title, hint, children }: { icon: IconName; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-700"><Icon name={icon} className="h-3.5 w-3.5" /></span>
          {title}
        </h3>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

/** Your notes about contacts plus automatic "status changed" lines, newest first. */
function Timeline({ companyId }: { companyId: number }) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const notes = useQuery({ queryKey: ['notes', companyId], queryFn: () => listNotes(companyId) })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notes', companyId] })
  const add = useMutation({ mutationFn: () => addNote(companyId, text.trim()), onSuccess: () => { setText(''); refresh() } })
  const remove = useMutation({ mutationFn: (noteId: number) => deleteNote(companyId, noteId), onSuccess: refresh })
  const clear = useMutation({ mutationFn: () => clearNotes(companyId), onSuccess: refresh })

  return (
    <section className="mt-8 border-t border-slate-200 pt-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-700"><Icon name="clock" className="h-3.5 w-3.5" /></span>
          Histórico
        </h3>
        {/* Only offered when there is something to clear; asks first because it cannot be undone. */}
        {!!notes.data?.length && (
          <Button type="button" variant="danger" size="sm" disabled={clear.isPending}
            onClick={() => window.confirm('Limpar todo o histórico desta lead? Não dá para desfazer.') && clear.mutate()}>
            <Icon name="trash" className="h-3.5 w-3.5" /> Limpar histórico
          </Button>
        )}
      </div>
      <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) add.mutate() }}>
        <input className={fieldClass} placeholder="Regista um contacto ou nota..." maxLength={2000} value={text}
          onChange={(e) => setText(e.target.value)} />
        <Button type="submit" variant="primary" disabled={!text.trim() || add.isPending}>Adicionar</Button>
      </form>

      <ul className="space-y-2">
        {notes.data?.map((n) => (
          <li key={n.id} className={`rounded-lg px-3 py-2 text-sm ${n.automatic ? 'bg-slate-50 text-slate-500' : 'bg-surface ring-1 ring-slate-200'}`}>
            {/* Rendered as plain text: React escapes it, so notes can never inject HTML. */}
            <p className="whitespace-pre-wrap">{describeNote(n.content)}</p>
            <p className="mt-1 flex justify-between text-xs text-slate-400">
              {formatDateTime(n.createdAt)}
              {!n.automatic && (
                <Button type="button" variant="danger" size="sm" onClick={() => remove.mutate(n.id)}>
                  <Icon name="trash" className="h-3.5 w-3.5" /> Apagar
                </Button>
              )}
            </p>
          </li>
        ))}
        {notes.data?.length === 0 && <li className="text-sm text-slate-400">Ainda sem histórico.</li>}
      </ul>
    </section>
  )
}

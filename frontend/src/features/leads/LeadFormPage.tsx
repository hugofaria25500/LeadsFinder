import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { FormField, inputClass } from '../../components/FormField'
import { createLead, deleteLead, getLead, updateLead } from './api'
import { LeadActivity } from './LeadActivity'
import { leadFormSchema, type LeadFormValues } from './schema'
import { SiteAnalysisPanel } from './SiteAnalysisPanel'
import { LEAD_STATUSES, STATUS_LABEL, WEBSITE_LABEL } from './types'

const EMPTY: LeadFormValues = { name: '', category: '', address: '', city: '', phone: '', email: '', website: '', status: 'NEW', websiteStatus: 'UNKNOWN', nextFollowUp: '' }

/** One page for both "new lead" (/leads/new) and "edit lead" (/leads/:id). */
export function LeadFormPage() {
  const { id } = useParams() // undefined on /leads/new
  const leadId = id ? Number(id) : null
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: EMPTY,
  })

  // When editing, load the lead and fill the form with it.
  const existing = useQuery({ queryKey: ['lead', leadId], queryFn: () => getLead(leadId!), enabled: leadId !== null })
  useEffect(() => {
    const l = existing.data
    if (l) reset({ name: l.name, category: l.category ?? '', address: l.address ?? '', city: l.city ?? '',
      phone: l.phone ?? '', email: l.email ?? '', website: l.website ?? '', status: l.status, websiteStatus: l.websiteStatus, nextFollowUp: l.nextFollowUp ?? '' })
  }, [existing.data, reset])

  // After saving or deleting, refresh the cached lists and go back to the table.
  const done = () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); navigate('/leads') }
  const save = useMutation({
    mutationFn: (v: LeadFormValues) => (leadId ? updateLead(leadId, v) : createLead(v)),
    onSuccess: done,
  })
  const remove = useMutation({ mutationFn: () => deleteLead(leadId!), onSuccess: done })

  return (
    <section className="max-w-xl">
      <h2 className="mb-4 text-2xl font-semibold">{leadId ? 'Edit lead' : 'New lead'}</h2>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4">
        <FormField label="Name *" error={errors.name?.message}><input className={inputClass} {...register('name')} /></FormField>
        <FormField label="Category" error={errors.category?.message}><input className={inputClass} {...register('category')} /></FormField>
        <FormField label="Address" error={errors.address?.message}><input className={inputClass} {...register('address')} /></FormField>
        <FormField label="City" error={errors.city?.message}><input className={inputClass} {...register('city')} /></FormField>
        <FormField label="Phone" error={errors.phone?.message}><input className={inputClass} {...register('phone')} /></FormField>
        <FormField label="Email" error={errors.email?.message}><input className={inputClass} {...register('email')} /></FormField>
        <FormField label="Website" error={errors.website?.message}><input className={inputClass} placeholder="https://" {...register('website')} /></FormField>
        <FormField label="Website status (if no address above)">
          <select className={inputClass} {...register('websiteStatus')}>
            <option value="UNKNOWN">{WEBSITE_LABEL.UNKNOWN}</option>
            <option value="NOT_FOUND">{WEBSITE_LABEL.NOT_FOUND}</option>
          </select>
        </FormField>
        <FormField label="Status">
          <select className={inputClass} {...register('status')}>
            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </FormField>

        <FormField label="Next follow-up" error={errors.nextFollowUp?.message}>
          <input type="date" className={inputClass} {...register('nextFollowUp')} />
        </FormField>

        {save.isError &&<p className="text-sm text-red-600">Could not save. Check the fields and try again.</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={save.isPending} className="rounded bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50">Save</button>
          <button type="button" onClick={() => navigate('/leads')} className="rounded border px-4 py-2 text-sm">Cancel</button>
          {leadId && (
            <button type="button" className="ml-auto rounded border border-red-300 px-4 py-2 text-sm text-red-700"
              onClick={() => window.confirm('Delete this lead?') && remove.mutate()}>Delete</button>
          )}
        </div>
      </form>

      {/* Notes and history only make sense once the lead exists */}
      {existing.data && <SiteAnalysisPanel lead={existing.data} />}
      {leadId && <LeadActivity leadId={leadId} />}
    </section>
  )
}

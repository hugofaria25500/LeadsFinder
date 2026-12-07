import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button, Field, Modal, fieldClass } from '../../components/ui'
import { saveProject, type Project } from './api'
import { ClientPicker } from './ClientPicker'
import { USUAL_STEPS } from './progress'

/** Create a project for a lead; `onCreated` opens it so the tasks can be adjusted right away. */
export function NewProjectDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (p: Project) => void }) {
  const queryClient = useQueryClient()
  const [companyId, setCompanyId] = useState<number | null>(null)
  const [clientName, setClientName] = useState('')
  const [name, setName] = useState('')
  const [deadline, setDeadline] = useState('')
  const [usualSteps, setUsualSteps] = useState(true)

  // An empty name becomes "Site <client>".
  const finalName = name.trim() || (clientName ? `Site ${clientName}`.slice(0, 150) : '')
  const valid = companyId != null && finalName !== ''

  const save = useMutation({
    mutationFn: () => saveProject(null, {
      name: finalName, companyId, deadline: deadline || null, notes: null, steps: usualSteps ? USUAL_STEPS : [],
    }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      onCreated(created)
    },
  })

  return (
    <Modal title="Novo projeto" onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate() }}>
        <ClientPicker categoryId={null} companyId={companyId}
          onChange={(id, leadName) => { setCompanyId(id); setClientName(leadName) }} />
        <Field label="Nome do projeto">
          <input className={fieldClass} maxLength={150} placeholder={clientName ? `Site ${clientName}` : 'Ex: Site novo'} value={name}
            onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Prazo de entrega">
          <input type="date" className={fieldClass} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </Field>
        <label className="flex items-start gap-2.5 text-sm text-slate-700">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-indigo-500" checked={usualSteps} onChange={(e) => setUsualSteps(e.target.checked)} />
          <span>Começar com os passos habituais<span className="block text-xs text-slate-500">{USUAL_STEPS.join(', ')}</span></span>
        </label>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível criar o projeto.</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={!valid || save.isPending}>Criar projeto</Button>
        </div>
      </form>
    </Modal>
  )
}

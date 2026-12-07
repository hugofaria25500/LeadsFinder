import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Button, Drawer, Field, fieldClass } from '../../components/ui'
import { ROUTES } from '../../routes'
import { addTask, deleteProject, deleteTask, saveProject, setTaskDone, type Project, type Task } from './api'
import { ClientPicker } from './ClientPicker'
import { progress } from './progress'

/** One project: what is left, what is done, and its details. */
export function ProjectDrawer({ project, onClose }: { project: Project; onClose: () => void }) {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['projects'] })
  const [title, setTitle] = useState('')

  const add = useMutation({ mutationFn: () => addTask(project.id, title.trim()), onSuccess: () => { setTitle(''); return refresh() } })
  const toggle = useMutation({ mutationFn: (t: Task) => setTaskDone(project.id, t.id, !t.done), onSuccess: refresh })
  const removeTask = useMutation({ mutationFn: (t: Task) => deleteTask(project.id, t.id), onSuccess: refresh })
  const remove = useMutation({ mutationFn: () => deleteProject(project.id), onSuccess: () => { onClose(); return refresh() } })

  const { done, total, percent } = progress(project.tasks)

  const section = (label: string, items: Task[], empty: string) => (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">{label} ({items.length})</h3>
      {items.length === 0 && <p className="text-sm text-slate-500">{empty}</p>}
      <ul className="space-y-1.5">
        {items.map((t) => (
          <li key={t.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-500" checked={t.done} onChange={() => toggle.mutate(t)} />
              <span className={`break-words ${t.done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{t.title}</span>
            </label>
            <Button variant="danger" size="sm" aria-label={`Apagar tarefa ${t.title}`} onClick={() => removeTask.mutate(t)}>
              <Icon name="trash" className="h-3.5 w-3.5" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <Drawer title={project.name} subtitle={project.companyName ?? 'Sem cliente'} onClose={onClose}>
      <div className="space-y-6">
        <div>
          <div className="mb-1.5 flex justify-between text-sm text-slate-500">
            <span>{done} de {total} feitas</span><span>{percent}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) add.mutate() }}>
          <input className={fieldClass} maxLength={200} placeholder="Nova tarefa…" aria-label="Nova tarefa" value={title}
            onChange={(e) => setTitle(e.target.value)} />
          <Button type="submit" variant="primary" disabled={!title.trim() || add.isPending}><Icon name="plus" /> Juntar</Button>
        </form>

        {section('Por fazer', project.tasks.filter((t) => !t.done), total === 0 ? 'Junta a primeira tarefa.' : 'Está tudo feito.')}
        {section('Pronto', project.tasks.filter((t) => t.done), 'Ainda nada. Marca uma tarefa quando acabares.')}
        {(add.isError || toggle.isError || removeTask.isError || remove.isError) && (
          <p className="text-sm text-rose-600">Não foi possível guardar a alteração.</p>
        )}

        <ProjectDetails project={project} />

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          {project.categoryId != null && project.categoryName != null ? (
            <Link className="text-sm text-indigo-300 hover:underline"
              to={`${ROUTES.category({ id: project.categoryId, name: project.categoryName })}?lead=${project.companyId}`}>
              Abrir a ficha do cliente
            </Link>
          ) : <span />}
          <Button variant="danger" onClick={() => window.confirm(`Apagar o projeto ${project.name}?`) && remove.mutate()}>
            <Icon name="trash" /> Apagar projeto
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

/** Name, client, deadline and notes of an existing project. */
function ProjectDetails({ project }: { project: Project }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(project.name)
  const [companyId, setCompanyId] = useState(project.companyId)
  const [deadline, setDeadline] = useState(project.deadline ?? '')
  const [notes, setNotes] = useState(project.notes ?? '')
  // A project whose client was deleted may be saved without one; otherwise a client must stay chosen.
  const valid = name.trim() !== '' && (companyId != null || project.companyId == null)

  const save = useMutation({
    mutationFn: () => saveProject(project.id, { name: name.trim(), companyId, deadline: deadline || null, notes: notes.trim() || null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  })

  return (
    <form className="space-y-4 border-t border-slate-200 pt-5" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate() }}>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">Detalhes</h3>
      <Field label="Nome" required>
        <input className={fieldClass} maxLength={150} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <ClientPicker categoryId={project.categoryId} companyId={companyId} onChange={(id) => setCompanyId(id)} />
      <Field label="Prazo de entrega">
        <input type="date" className={fieldClass} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </Field>
      <Field label="Notas">
        <textarea className={fieldClass} rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar.</p>}
      <div className="flex items-center justify-end gap-3">
        {save.isSuccess && <span className="text-sm text-emerald-400">Guardado</span>}
        <Button type="submit" variant="primary" disabled={!valid || save.isPending}>Guardar detalhes</Button>
      </div>
    </form>
  )
}

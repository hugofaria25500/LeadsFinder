import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Button, Card, EmptyState, PageHeader } from '../../components/ui'
import { formatDate, formatDay } from '../crm/format'
import { COLOR_STYLE } from '../crm/types'
import { listProjects } from './api'
import { NewProjectDialog } from './NewProjectDialog'
import { ProjectDrawer } from './ProjectDrawer'
import { STATE_LABEL, STATE_STYLE, deadlineInfo, progress, type ProjectState } from './progress'

const FILTERS: (ProjectState | 'ALL')[] = ['ALL', 'TODO', 'DOING', 'DONE']

/** The websites being built: for whom, how far along, and what comes next. */
export function ProjectsPage() {
  const projects = useQuery({ queryKey: ['projects'], queryFn: listProjects })
  const [filter, setFilter] = useState<ProjectState | 'ALL'>('ALL')
  // Like the lead panel, what is open lives in the address: ?projeto=3 or ?projeto=novo
  const [params, setParams] = useSearchParams()
  const selected = params.get('projeto')
  const show = (value: string | number | null) => setParams(value == null ? {} : { projeto: String(value) })

  const list = projects.data ?? []
  const inFilter = (f: ProjectState | 'ALL') => list.filter((p) => f === 'ALL' || progress(p.tasks).state === f)
  // Looked up on every render so the panel always shows the latest data.
  const open = list.find((p) => String(p.id) === selected)

  return (
    <div>
      <PageHeader title="Projetos" subtitle="O que já está pronto e o que falta fazer em cada cliente."
        actions={<Button variant="primary" onClick={() => show('novo')}><Icon name="plus" /> Novo projeto</Button>} />

      {projects.isSuccess && list.length === 0 ? (
        <EmptyState title="Ainda sem projetos" text="Escolhe um cliente de uma categoria e acompanha o que falta fazer no site."
          action={<Button variant="primary" onClick={() => show('novo')}>Criar o primeiro</Button>} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Button key={f} size="sm" variant={filter === f ? 'primary' : 'secondary'} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'ALL' ? 'Todos' : STATE_LABEL[f]} ({inFilter(f).length})
              </Button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {inFilter(filter).map((p) => {
              const { done, total, percent, state } = progress(p.tasks)
              const next = p.tasks.find((t) => !t.done)
              const deadline = deadlineInfo(p)
              return (
                <Card key={p.id} role="button" tabIndex={0} aria-label={`Abrir ${p.name}`} onClick={() => show(p.id)}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(p.id) } }}
                  className="flex cursor-pointer flex-col gap-3 p-5 transition hover:ring-indigo-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{p.name}</p>
                      <p className="truncate text-sm text-slate-500">{p.companyName ?? 'Sem cliente'}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATE_STYLE[state]}`}>{STATE_LABEL[state]}</span>
                  </div>

                  {p.categoryName && p.categoryColor && (
                    <span className={`self-start rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOR_STYLE[p.categoryColor].soft}`}>{p.categoryName}</span>
                  )}

                  <div>
                    <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                      <span>{done} de {total} feitas</span><span>{percent}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>

                  <p className="truncate text-sm text-slate-600">{next ? `A seguir: ${next.title}` : total > 0 ? 'Tudo feito' : 'Sem tarefas'}</p>

                  {/* Creation date always; deadline only when there is one. */}
                  <div className="mt-auto space-y-1 text-xs">
                    <p className="flex items-center gap-1.5 text-slate-500">
                      <Icon name="clock" className="h-3.5 w-3.5" /> Criado em {formatDay(p.createdAt)}
                    </p>
                    {deadline && p.deadline && (
                      <p className={`flex items-center gap-1.5 ${deadline.style}`}>
                        <Icon name="calendar" className="h-3.5 w-3.5" /> Prazo {formatDate(p.deadline)} · {deadline.label}
                      </p>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {selected === 'novo' && <NewProjectDialog onClose={() => show(null)} onCreated={(p) => show(p.id)} />}
      {open && <ProjectDrawer key={open.id} project={open} onClose={() => show(null)} />}
    </div>
  )
}

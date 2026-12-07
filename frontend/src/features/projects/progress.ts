// How far a project is, worked out from its checklist (nothing about it is stored).
import type { Project, Task } from './api'

/** The usual steps of a website, offered as the first tasks of a new project. */
export const USUAL_STEPS = ['Briefing', 'Design', 'Desenvolvimento', 'Revisão com o cliente', 'Publicação']

export type ProjectState = 'TODO' | 'DOING' | 'DONE'

export const STATE_LABEL: Record<ProjectState, string> = { TODO: 'Por começar', DOING: 'Em curso', DONE: 'Concluído' }

export const STATE_STYLE: Record<ProjectState, string> = {
  TODO: 'bg-slate-100 text-slate-600',
  DOING: 'bg-indigo-500/15 text-indigo-300',
  DONE: 'bg-emerald-500/15 text-emerald-300',
}

export function progress(tasks: Task[]) {
  const done = tasks.filter((t) => t.done).length
  const total = tasks.length
  const state: ProjectState = total > 0 && done === total ? 'DONE' : done > 0 ? 'DOING' : 'TODO'
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100), state }
}

/** Text and colour of the deadline; a finished project is never "late". */
export function deadlineInfo(project: Pick<Project, 'daysLeft' | 'tasks'>) {
  const days = project.daysLeft
  if (days == null) return null
  if (progress(project.tasks).state === 'DONE') return { label: 'Entregue', style: 'text-slate-500' }
  if (days < 0) return { label: days === -1 ? 'Atrasado 1 dia' : `Atrasado ${-days} dias`, style: 'text-rose-400' }
  if (days === 0) return { label: 'Entrega hoje', style: 'text-amber-300' }
  return { label: days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`, style: days <= 7 ? 'text-amber-300' : 'text-slate-500' }
}

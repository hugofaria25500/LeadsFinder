import { apiFetch } from '../../api/client'
import type { ColorName } from '../crm/types'

/** Mirrors Dtos.TaskResponse. */
export interface Task {
  id: number
  title: string
  done: boolean
}

/** Mirrors Dtos.ProjectResponse. The client fields are null once that lead was deleted. */
export interface Project {
  id: number
  name: string
  companyId: number | null
  companyName: string | null
  categoryId: number | null
  categoryName: string | null
  categoryColor: ColorName | null
  deadline: string | null // yyyy-mm-dd
  daysLeft: number | null // negative once the deadline passed
  notes: string | null
  createdAt: string // ISO instant
  tasks: Task[]
}

/** What the forms send (Dtos.ProjectRequest). `steps` is only used when creating. */
export interface ProjectInput {
  name: string
  companyId: number | null
  deadline: string | null
  notes: string | null
  steps?: string[]
}

export const listProjects = () => apiFetch<Project[]>('/api/projects')

export const saveProject = (id: number | null, body: ProjectInput) =>
  apiFetch<Project>(id ? `/api/projects/${id}` : '/api/projects', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) })

export const deleteProject = (id: number) => apiFetch<void>(`/api/projects/${id}`, { method: 'DELETE' })

export const addTask = (projectId: number, title: string) =>
  apiFetch<Project>(`/api/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify({ title }) })

export const setTaskDone = (projectId: number, taskId: number, done: boolean) =>
  apiFetch<Project>(`/api/projects/${projectId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ done }) })

export const deleteTask = (projectId: number, taskId: number) =>
  apiFetch<Project>(`/api/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' })

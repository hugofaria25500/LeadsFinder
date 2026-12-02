import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../../api/client'

/** Placeholder home page; for now it only proves the UI can reach the backend. */
export function DashboardPage() {
  // useQuery handles loading / error / caching for us.
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<{ status: string }>('/api/health'),
  })

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold">Dashboard</h2>
      <p className="text-sm text-slate-600">
        Backend:{' '}
        {health.isPending && 'checking...'}
        {health.isError && <span className="text-red-600">unreachable</span>}
        {health.isSuccess && <span className="text-green-600">{health.data.status}</span>}
      </p>
    </section>
  )
}

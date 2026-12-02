import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { apiFetch } from '../../api/client'
import { FormField, inputClass } from '../../components/FormField'
import { DataCard } from './DataCard'

export const getSettings = () => apiFetch<{ googleConfigured: boolean }>('/api/settings')

/** Optional settings. Right now: the user's own Google Places API key. */
export function SettingsPage() {
  const queryClient = useQueryClient()
  const [key, setKey] = useState('')
  const settings = useQuery({ queryKey: ['settings'], queryFn: getSettings })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['settings'] })
  const save = useMutation({
    mutationFn: () => apiFetch<void>('/api/settings/google-api-key', { method: 'PUT', body: JSON.stringify({ apiKey: key.trim() }) }),
    onSuccess: () => { setKey(''); refresh() }, // clear the field: the key is never shown again
  })
  const remove = useMutation({
    mutationFn: () => apiFetch<void>('/api/settings/google-api-key', { method: 'DELETE' }),
    onSuccess: refresh,
  })

  return (
    <section className="max-w-xl space-y-4">
      <h2 className="text-2xl font-semibold">Settings</h2>

      <div className="space-y-3 rounded border border-slate-200 bg-white p-4">
        <h3 className="font-semibold">Google Places (optional)</h3>
        <p className="text-sm text-slate-600">
          Gives richer results than OpenStreetMap. Needs your own Google Cloud API key with the Places API (New) enabled.
          Google bills by usage, so set a budget or quota in your Google Cloud console. The key is stored only on this
          computer and is never shown again after saving.
        </p>
        <p className="text-sm">
          Status: <strong>{settings.data?.googleConfigured ? 'key saved' : 'not configured'}</strong>
        </p>
        <FormField label="API key">
          {/* type=password hides the key on screen; autoComplete off keeps it out of browser autofill */}
          <input type="password" className={inputClass} value={key} maxLength={200} autoComplete="off"
            onChange={(e) => setKey(e.target.value)} />
        </FormField>
        {save.isError && <p className="text-sm text-red-600">That does not look like a valid key.</p>}
        <div className="flex gap-3">
          <button className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
            disabled={key.trim().length < 20 || save.isPending} onClick={() => save.mutate()}>Save key</button>
          {settings.data?.googleConfigured && (
            <button className="rounded border border-red-300 px-4 py-2 text-sm text-red-700" onClick={() => remove.mutate()}>
              Remove key
            </button>
          )}
        </div>
      </div>
      <DataCard />
    </section>
  )
}

import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { downloadFile, uploadFile } from '../../api/client'

/** Export leads to CSV, and back up / restore the whole local database. */
export function DataCard() {
  const fileInput = useRef<HTMLInputElement>(null)

  const exportCsv = useMutation({ mutationFn: () => downloadFile('/api/export/leads.csv', 'leads.csv') })
  const backup = useMutation({ mutationFn: () => downloadFile('/api/backup', 'leadsfinder-backup.db') })
  const restore = useMutation({ mutationFn: (file: File) => uploadFile<{ status: string }>('/api/backup/restore', file) })

  const onFileChosen = (file: File | undefined) => {
    if (!file) return
    // Restoring replaces ALL current data, so ask first.
    if (window.confirm('Restore this backup? It will replace all current data the next time the app starts.')) {
      restore.mutate(file)
    }
    if (fileInput.current) fileInput.current.value = '' // allow choosing the same file again
  }

  return (
    <div className="space-y-3 rounded border border-slate-200 bg-white p-4">
      <h3 className="font-semibold">Your data</h3>
      <p className="text-sm text-slate-600">
        Everything is stored on this computer only. Export your leads to a spreadsheet, or keep a backup copy.
      </p>
      <div className="flex flex-wrap gap-3">
        <button className="rounded border px-4 py-2 text-sm disabled:opacity-50" disabled={exportCsv.isPending}
          onClick={() => exportCsv.mutate()}>Export leads (CSV)</button>
        <button className="rounded border px-4 py-2 text-sm disabled:opacity-50" disabled={backup.isPending}
          onClick={() => backup.mutate()}>Download backup</button>
        <button className="rounded border border-amber-300 px-4 py-2 text-sm text-amber-800"
          onClick={() => fileInput.current?.click()}>Restore backup...</button>
        <input ref={fileInput} type="file" accept=".db" className="hidden" onChange={(e) => onFileChosen(e.target.files?.[0])} />
      </div>
      {(exportCsv.isError || backup.isError) && <p className="text-sm text-red-600">Download failed.</p>}
      {restore.isError && <p className="text-sm text-red-600">That file is not a valid LeadsFinder backup.</p>}
      {restore.isSuccess && (
        <p className="rounded bg-green-50 p-3 text-sm text-green-800">
          Backup accepted. Close and reopen LeadsFinder to finish restoring. Your previous data is kept as a safety copy.
        </p>
      )}
    </div>
  )
}

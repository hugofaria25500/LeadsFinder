import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Icon } from '../../components/icons'
import { Button, Card, EmptyState, PageHeader, Stat } from '../../components/ui'
import { formatDate, formatEuro } from '../crm/format'
import { listSales } from '../sales/api'
import { deleteDomain, listDomains, renewDomain, type DomainItem } from './api'
import { DomainDialog } from './DomainDialog'
import { STATE_STYLE, daysLabel, domainState } from './state'

/** Domains you manage for clients: who they belong to, when they expire, what a year costs, and a one-click renewal. */
export function DomainsPage() {
  const queryClient = useQueryClient()
  const domains = useQuery({ queryKey: ['domains'], queryFn: listDomains })
  const clients = useQuery({ queryKey: ['sales'], queryFn: listSales })
  const [editing, setEditing] = useState<DomainItem | 'new' | null>(null)

  const refresh = () => { for (const key of ['domains', 'finance', 'sales']) queryClient.invalidateQueries({ queryKey: [key] }) }
  const renew = useMutation({ mutationFn: renewDomain, onSuccess: refresh })
  const remove = useMutation({ mutationFn: deleteDomain, onSuccess: refresh })

  const list = domains.data ?? []
  const soon = list.filter((d) => domainState(d.daysLeft) === 'SOON').length
  const expired = list.filter((d) => domainState(d.daysLeft) === 'EXPIRED').length
  // What the domains that are still running cost per year.
  const yearly = list.filter((d) => d.daysLeft >= 0).reduce((sum, d) => sum + (d.annualCost ?? 0), 0)

  return (
    <div>
      <PageHeader title="Domínios" subtitle="Os domínios dos teus clientes e quando acabam."
        actions={<Button variant="primary" onClick={() => setEditing('new')}><Icon name="plus" /> Novo domínio</Button>} />

      {domains.isSuccess && list.length === 0 ? (
        <EmptyState title="Ainda sem domínios" text="Regista o domínio de um cliente, a data em que expira e quanto custa por ano."
          action={<Button variant="primary" onClick={() => setEditing('new')}>Registar o primeiro</Button>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat icon="globe" label="Domínios" value={String(list.length)} accent="from-indigo-500/20" />
            <Stat icon="clock" label="A expirar (30 dias)" value={String(soon)} accent="from-amber-500/20" />
            <Stat icon="alert" label="Expirados" value={String(expired)} accent="from-rose-500/20" />
            <Stat icon="euro" label="Custo por ano" value={formatEuro(yearly)} accent="from-emerald-500/20" />
          </div>

          <div className="mt-4 space-y-3">
            {list.map((d) => {
              const state = domainState(d.daysLeft)
              return (
                // The whole row opens the edit form; the buttons and the client link stop the click.
                <Card key={d.id} role="button" tabIndex={0} aria-label={`Editar ${d.name}`} onClick={() => setEditing(d)}
                  onKeyDown={(ev) => { if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); setEditing(d) } }}
                  className="flex cursor-pointer flex-wrap items-center gap-4 p-4 transition hover:ring-indigo-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  <div className="min-w-0 flex-1 basis-60">
                    <p className="truncate font-medium text-slate-900">{d.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {d.companyId && d.companyName
                        ? <span className="text-indigo-300">{d.companyName}</span>
                        : 'Sem cliente'}
                      {d.registrar && ` · ${d.registrar}`}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-slate-900">{d.annualCost != null ? `${formatEuro(d.annualCost)} /ano` : '–'}</p>
                    <p className="text-xs text-slate-500">até {formatDate(d.expiresOn)}</p>
                  </div>
                  <span className={`min-w-36 rounded-full px-3 py-1 text-center text-xs font-semibold ${STATE_STYLE[state]}`}>{daysLabel(d.daysLeft)}</span>
                  <div className="flex gap-2">
                    <Button variant="edit" size="sm" disabled={renew.isPending}
                      onClick={(e) => { e.stopPropagation(); if (window.confirm(`Renovar ${d.name} por mais um ano?`)) renew.mutate(d.id) }}>
                      <Icon name="clock" className="h-3.5 w-3.5" /> Renovar +1 ano
                    </Button>
                    <Button variant="danger" size="sm"
                      onClick={(e) => { e.stopPropagation(); if (window.confirm(`Apagar ${d.name}?`)) remove.mutate(d.id) }}>
                      <Icon name="trash" className="h-3.5 w-3.5" /> Apagar
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {editing && <DomainDialog existing={editing === 'new' ? undefined : editing} clients={clients.data ?? []} onClose={() => setEditing(null)} />}
    </div>
  )
}

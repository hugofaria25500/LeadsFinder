import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Card, EmptyState, PageHeader } from '../../components/ui'
import { ROUTES } from '../../routes'
import { formatDate, formatPhone, initials } from '../crm/format'
import { COLOR_STYLE, avatarColor, potentialStyle } from '../crm/types'
import { listWins } from './api'

/** "Conquistas": every lead you won, newest first. Click one to open it in its category. */
export function WinsPage() {
  const wins = useQuery({ queryKey: ['wins'], queryFn: listWins })
  const list = wins.data ?? []

  return (
    <div>
      <PageHeader title="Conquistas" subtitle={list.length ? `${list.length} ${list.length === 1 ? 'lead ganha' : 'leads ganhas'}. Bom trabalho!` : 'As leads que ganhares ficam aqui.'} />

      {wins.isSuccess && list.length === 0 && (
        <EmptyState title="Ainda sem conquistas" text="Quando passares uma lead a “Ganho”, ela aparece aqui." />
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((w) => (
          <Link key={w.id} to={`${ROUTES.category({ id: w.categoryId, name: w.categoryName })}?lead=${w.id}`} className="block">
            <Card className="h-full bg-gradient-to-br from-emerald-500/10 to-transparent p-5 transition hover:ring-emerald-400/40">
              <div className="flex items-start gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${COLOR_STYLE[avatarColor(w.name)].soft}`}>
                  {initials(w.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{w.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`h-1.5 w-1.5 rounded-full ${COLOR_STYLE[w.categoryColor].dot}`} /> {w.categoryName}
                  </p>
                </div>
                <span className="text-emerald-400"><Icon name="trophy" className="h-5 w-5" /></span>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="min-w-0 truncate text-slate-600">{w.contactName ?? (w.phone ? formatPhone(w.phone) : '')}</span>
                {w.potential != null && (
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${potentialStyle(w.potential)}`}>{w.potential}/10</span>
                )}
              </div>
              <p className="mt-3 text-xs text-slate-500">Ganha a {formatDate(w.wonAt.slice(0, 10))}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

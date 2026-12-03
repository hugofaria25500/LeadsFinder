// Small building blocks shared by every screen, so the whole app looks the same.
import { useEffect, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

// ---------- Button ----------
const VARIANTS = {
  primary: 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-950/40 ring-1 ring-inset ring-white/10 hover:from-indigo-400 hover:to-indigo-500',
  secondary: 'bg-surface text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100',
  // Edit and delete have their own tinted background so they are easy to spot; use them with an icon.
  edit: 'bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30 hover:bg-indigo-500/25',
  danger: 'bg-rose-500/15 text-rose-400 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25',
} as const

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; size?: 'md' | 'sm' }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition ${size === 'sm' ? 'gap-1.5 px-2.5 py-1 text-xs' : 'gap-2 px-3.5 py-2 text-sm'}
        focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface
        disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    />
  )
}

// ---------- Form pieces ----------
/** Shared classes so every input, select and textarea looks identical. */
export const fieldClass =
  'block w-full rounded-xl border-0 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 transition ' +
  'placeholder:text-slate-400 hover:ring-slate-400 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 ' +
  // a Field with an error turns its input red (see Field below)
  'group-data-[invalid=true]:ring-rose-500'

/** Label + input slot + error message. `required` adds a red asterisk. */
export function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="group block" data-invalid={!!error}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}{required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-rose-500">{error}</span>}
    </label>
  )
}

// ---------- Layout pieces ----------
export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`rounded-2xl bg-surface/90 shadow-lg shadow-black/20 ring-1 ring-white/[0.06] backdrop-blur ${className}`}>{children}</div>
}

/** A number card with an icon and a soft coloured glow in the corner. */
export function Stat({ icon, label, value, accent }: { icon: IconName; label: string; value: string; accent: string }) {
  return (
    <Card className={`relative overflow-hidden bg-gradient-to-br ${accent} to-transparent p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-600"><Icon name={icon} /></span>
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
    </Card>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 gap-2">{actions}</div>
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-surface/40 px-6 py-16 text-center">
      <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
        <Icon name="inbox" className="h-6 w-6" />
      </span>
      <p className="text-base font-medium text-slate-900">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ---------- Overlays ----------
/** Closes an overlay when Escape is pressed. */
function useEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
}

/** Centered dialog with a dimmed background. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEscape(onClose)
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title}
        className="relative w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl ring-1 ring-white/[0.08]">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">{title}</h2>
        {children}
      </div>
    </div>
  )
}

/** Panel that slides in from the right (used to view and edit a lead). */
export function Drawer({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  useEscape(onClose)
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title}
        className="drawer-in absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-surface shadow-2xl ring-1 ring-white/[0.06]">
        <header className="flex items-start justify-between border-b border-slate-200 bg-gradient-to-b from-indigo-50/60 to-transparent px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </aside>
    </div>
  )
}

import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from './Button'
import { cx } from '../../utils/format'

export function Skeleton({ className = '' }) {
  return <div className={cx('skeleton', className)} />
}

export function CardGridSkeleton({ count = 3, className = '' }) {
  return (
    <div className={cx('grid gap-7 sm:grid-cols-2 lg:grid-cols-3', className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-52" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}

export function PageLoading() {
  return (
    <div className="wrap py-24" aria-busy="true">
      <Skeleton className="mb-4 h-4 w-40" />
      <Skeleton className="mb-10 h-16 w-2/3" />
      <CardGridSkeleton />
    </div>
  )
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-white/60 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-maroon-50 text-maroon"><Inbox size={24} /></span>
      <h3 className="font-serif text-2xl font-semibold text-char">{title}</h3>
      {message && <p className="max-w-sm text-sm text-mute">{message}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-err/20 bg-err-bg/50 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-err-bg text-err"><AlertTriangle size={24} /></span>
      <h3 className="font-serif text-2xl font-semibold text-char">{title}</h3>
      {message && <p className="max-w-md text-sm text-mute">{message}</p>}
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}><RefreshCw size={14} /> Try again</Button>
      )}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../lib/api'
import { ABNORMALITY_TYPES, BUBBLE_LOCATIONS } from '../lib/phm'
import { Alert, EmptyState, Skeleton } from './ui'

interface HistoryRow {
  id: number
  case_number: number | null
  task1: number
  task2: number
  task3: number
  task4: number
  task5: number
  created_at: string
  source: string
}

function describe(row: HistoryRow): string {
  if (row.task1 === 0) return 'No abnormality'
  const type = ABNORMALITY_TYPES[row.task2] ?? 'Unknown fault'
  if (row.task2 === 2) return `${type} at ${BUBBLE_LOCATIONS[row.task3] ?? row.task3}`
  if (row.task2 === 3) return `${type} on SV${row.task4} (${row.task5.toFixed(1)}% open)`
  return type
}

/** Relative time, so a long list scans quickly. */
function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000))
  if (secs < 60) return `${secs}s ago`
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return new Date(iso).toLocaleDateString()
}

/**
 * Recent predictions.
 *
 * Errors used to go only to console.log, so a failed fetch looked identical to
 * an empty history. Now the failure is surfaced with a retry, and the loading
 * state is a skeleton rather than the word "Loading...".
 */
export default function HistoryPanel({ refreshKey = 0 }: { refreshKey?: number }) {
  const [rows, setRows] = useState<HistoryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get<HistoryRow[]>('/api/predictions', { params: { limit: 10 } })
      setRows(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(errorMessage(err, 'Could not load history.'))
    } finally {
      setLoading(false)
    }
  }, [])

  // Re-fetch when the parent signals a new prediction was made.
  useEffect(() => {
    void load()
  }, [load, refreshKey])

  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert>
        <p>{error}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-2 rounded-lg border border-current/30 px-2.5 py-1 text-xs font-semibold transition hover:bg-white/5"
        >
          Retry
        </button>
      </Alert>
    )
  }

  if (rows.length === 0) {
    return <EmptyState title="No predictions yet" hint="Upload a CSV or run the sample values." />
  }

  return (
    <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
      {rows.map((row) => {
        const abnormal = row.task1 !== 0
        return (
          <li
            key={row.id}
            className="rounded-xl border border-ink-700/70 bg-ink-800/50 px-3 py-2.5 transition hover:border-ink-700 hover:bg-ink-800"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${abnormal ? 'bg-rose-400' : 'bg-emerald-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate text-sm font-medium text-slate-200">
                  {abnormal ? 'Abnormal' : 'Normal'}
                </span>
              </span>
              <time
                dateTime={row.created_at}
                title={new Date(row.created_at).toLocaleString()}
                className="shrink-0 font-mono text-[11px] text-slate-500"
              >
                {timeAgo(row.created_at)}
              </time>
            </div>
            <p className="mt-1 truncate pl-4 text-xs text-slate-500">
              {describe(row)}
              {row.case_number != null ? ` · case ${row.case_number}` : ''}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

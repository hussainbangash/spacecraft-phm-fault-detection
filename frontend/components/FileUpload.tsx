import { useRef, useState } from 'react'
import { Spinner } from './ui'

interface FileUploadProps {
  onUpload: (file: File) => void
  loading: boolean
}

const REQUIRED_COLUMNS = ['TIME', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']

/**
 * CSV dropzone.
 *
 * Now a real <button>, so it is reachable by keyboard and announced to screen
 * readers - it used to be a plain <div onClick>, which mouse users could operate
 * and nobody else could. Drag-and-drop is wired up too; the dashed border implied
 * it before but no drop handler existed.
 */
export default function FileUpload({ onUpload, loading }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [rejected, setRejected] = useState<string | null>(null)

  const accept = (file: File | undefined) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setRejected(`"${file.name}" is not a .csv file.`)
      return
    }
    setRejected(null)
    onUpload(file)
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        aria-label="Choose or drop a CSV file of sensor data"
        onDragOver={(e) => {
          e.preventDefault()
          if (!loading) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!loading) accept(e.dataTransfer.files?.[0])
        }}
        className={`w-full rounded-xl border-2 border-dashed px-6 py-10 text-center transition disabled:cursor-not-allowed ${
          dragging
            ? 'border-sky-400 bg-sky-500/10'
            : 'border-ink-700 hover:border-slate-500 hover:bg-white/[0.02]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => accept(e.target.files?.[0])}
          className="hidden"
          disabled={loading}
          tabIndex={-1}
        />

        {loading ? (
          <span className="flex flex-col items-center gap-3">
            <Spinner className="h-8 w-8" />
            <span className="text-sm text-slate-400">Running inference…</span>
          </span>
        ) : (
          <span className="flex flex-col items-center gap-2">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-slate-500"
            >
              <path
                d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-sm font-semibold text-slate-200">
              Drop a CSV here, or click to browse
            </span>
            <span className="text-xs text-slate-500">One telemetry case per file</span>
          </span>
        )}
      </button>

      {rejected ? (
        <p role="alert" className="text-xs text-rose-300">
          {rejected}
        </p>
      ) : null}

      <p className="text-xs text-slate-500">
        Expected columns:{' '}
        {REQUIRED_COLUMNS.map((c) => (
          <code
            key={c}
            className="mr-1 inline-block rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-400"
          >
            {c}
          </code>
        ))}
      </p>
    </div>
  )
}

import { useState } from 'react'
import { api, errorMessage } from '../lib/api'
import { Button, Spinner } from './ui'

/** Test cases shipped in the repo's test/data folder. */
const TEST_FILES = [
  'Case178.csv',
  'Case179.csv',
  'Case180.csv',
  'Case181.csv',
  'Case182.csv',
] as const

type State = 'idle' | 'running' | 'done' | 'error'

/**
 * Replays a recorded telemetry case through the model to simulate a live feed.
 *
 * The file is now an explicit choice rather than a hidden random pick - picking
 * at random made the demo unreproducible, since you could not tell which case
 * produced a given result.
 */
export default function StreamingPanel({ onComplete }: { onComplete?: () => void }) {
  const [file, setFile] = useState<string>(TEST_FILES[0])
  const [state, setState] = useState<State>('idle')
  const [message, setMessage] = useState('')

  const run = async () => {
    setState('running')
    setMessage(`Streaming ${file}…`)
    try {
      const { data } = await api.post(`/api/stream/test-data/${file}`)
      const n = data?.total_predictions
      setState('done')
      setMessage(
        typeof n === 'number'
          ? `Processed ${n} prediction${n === 1 ? '' : 's'} from ${file}.`
          : `Finished streaming ${file}.`
      )
      onComplete?.()
    } catch (err) {
      setState('error')
      setMessage(errorMessage(err, 'Could not stream the test data.'))
    }
  }

  const tone =
    state === 'error'
      ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
      : state === 'done'
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
        : 'border-ink-700 bg-ink-800/50 text-slate-400'

  return (
    <div className="space-y-3">
      <div>
        <label
          htmlFor="stream-file"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-slate-500"
        >
          Test case
        </label>
        <select
          id="stream-file"
          value={file}
          onChange={(e) => setFile(e.target.value)}
          disabled={state === 'running'}
          className="w-full rounded-lg border border-ink-700 bg-ink-950/60 px-3 py-2 font-mono text-sm text-slate-100 outline-none transition focus:border-sky-500 disabled:opacity-50"
        >
          {TEST_FILES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <Button onClick={run} disabled={state === 'running'} className="w-full">
        {state === 'running' ? (
          <>
            <Spinner className="h-4 w-4" /> Streaming…
          </>
        ) : (
          'Start stream'
        )}
      </Button>

      {message ? (
        <p
          role={state === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border px-3 py-2 text-xs ${tone}`}
        >
          {message}
        </p>
      ) : (
        <p className="text-xs text-slate-600">
          Replays a recorded case through the five model heads and records each result.
        </p>
      )}
    </div>
  )
}

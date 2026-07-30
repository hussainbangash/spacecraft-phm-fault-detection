import { useState } from 'react'
import { api, errorMessage } from '../lib/api'
import type { PredictionResult } from '../lib/phm'
import { Button, Spinner } from './ui'

interface PredictionFormProps {
  onPredict: (result: PredictionResult) => void
  setError: (error: string | null) => void
}

const SENSORS = [1, 2, 3, 4, 5, 6, 7] as const

type Field = `p${(typeof SENSORS)[number]}_${'mean' | 'std'}`

const EMPTY: Record<Field, string> = {
  p1_mean: '', p1_std: '',
  p2_mean: '', p2_std: '',
  p3_mean: '', p3_std: '',
  p4_mean: '', p4_std: '',
  p5_mean: '', p5_std: '',
  p6_mean: '', p6_std: '',
  p7_mean: '', p7_std: '',
}

/**
 * A representative nominal telemetry window, so the form can be demonstrated
 * without hand-typing fourteen numbers. Values are in the same range as the
 * PHMAP-2023 training data.
 */
const SAMPLE: Record<Field, string> = {
  p1_mean: '0.512', p1_std: '0.021',
  p2_mean: '0.498', p2_std: '0.019',
  p3_mean: '0.505', p3_std: '0.024',
  p4_mean: '0.487', p4_std: '0.018',
  p5_mean: '0.521', p5_std: '0.022',
  p6_mean: '0.493', p6_std: '0.020',
  p7_mean: '0.509', p7_std: '0.023',
}

export default function PredictionForm({ onPredict, setError }: PredictionFormProps) {
  // Kept as strings so clearing a field stays empty instead of becoming NaN,
  // which is what happened when the raw parseFloat result was stored in state.
  const [values, setValues] = useState<Record<Field, string>>(EMPTY)
  const [submitting, setSubmitting] = useState(false)

  const set = (name: Field, value: string) =>
    setValues((prev) => ({ ...prev, [name]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      // Convert once, at the boundary, where a number is actually required.
      const payload = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, Number(v)])
      )
      const { data } = await api.post<PredictionResult>('/predict/sensors', payload)
      onPredict(data)
    } catch (err) {
      setError(errorMessage(err, 'Could not run the prediction.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Mean and standard deviation per pressure sensor.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setValues(SAMPLE)}
            className="rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-500 hover:text-white"
          >
            Load sample
          </button>
          <button
            type="button"
            onClick={() => setValues(EMPTY)}
            className="rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-500 hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid max-h-80 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
        {SENSORS.map((s) => (
          <fieldset
            key={s}
            className="rounded-xl border border-ink-700/70 bg-ink-800/50 p-3"
          >
            <legend className="px-1 font-mono text-xs font-semibold text-sky-300">P{s}</legend>
            <div className="mt-1 space-y-2">
              {(['mean', 'std'] as const).map((kind) => {
                const name = `p${s}_${kind}` as Field
                return (
                  <div key={name}>
                    <label htmlFor={name} className="sr-only">
                      Sensor P{s} {kind === 'mean' ? 'mean' : 'standard deviation'}
                    </label>
                    <input
                      id={name}
                      name={name}
                      type="number"
                      step="0.001"
                      inputMode="decimal"
                      placeholder={kind === 'mean' ? 'Mean' : 'Std dev'}
                      value={values[name]}
                      onChange={(e) => set(name, e.target.value)}
                      required
                      className="w-full rounded-lg border border-ink-700 bg-ink-950/60 px-3 py-2 font-mono text-sm text-slate-100 outline-none transition placeholder:font-sans placeholder:text-slate-600 focus:border-sky-500"
                    />
                  </div>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? (
          <>
            <Spinner className="h-4 w-4" /> Predicting…
          </>
        ) : (
          'Run prediction'
        )}
      </Button>
    </form>
  )
}

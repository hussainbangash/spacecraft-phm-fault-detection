import {
  abnormalityLabel,
  bubbleLocationLabel,
  isAbnormal,
  severityOf,
  solenoidLabel,
  taskBreakdown,
  SEVERITY_STYLES,
  type PredictionResult,
} from '../lib/phm'
import { Stat } from './ui'

/**
 * Prediction readout.
 *
 * Restructured so the verdict is the first thing you see, then the three
 * diagnostic details, then the raw per-task values for anyone checking the
 * model output directly. Severity is carried by an explicit label as well as
 * colour, so it does not rely on colour vision alone.
 */
export default function ResultsDisplay({ prediction }: { prediction: PredictionResult }) {
  const severity = severityOf(prediction)
  const style = SEVERITY_STYLES[severity]
  const abnormal = isAbnormal(prediction)
  const ratio = prediction.task5_opening_ratio

  return (
    <div className="space-y-5">
      {/* Verdict */}
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-4 ${style.chip}`}>
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3" aria-hidden="true">
            {abnormal ? (
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${style.dot}`} />
            ) : null}
            <span className={`relative inline-flex h-3 w-3 rounded-full ${style.dot}`} />
          </span>
          <div>
            <p className="text-base font-bold">
              {abnormal ? 'Fault detected' : 'System nominal'}
            </p>
            <p className="text-xs opacity-80">
              {abnormal ? abnormalityLabel(prediction) : 'No abnormality in this telemetry window'}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-current/30 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]">
          {style.label}
        </span>
      </div>

      {/* Diagnostic detail */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Bubble location"
          value={bubbleLocationLabel(prediction)}
          tone={prediction.task3_bubble_location > 0 ? 'warn' : 'default'}
        />
        <Stat
          label="Failed solenoid"
          value={solenoidLabel(prediction)}
          tone={prediction.task4_failed_solenoid > 0 ? 'bad' : 'default'}
        />
        <Stat
          label="Opening ratio"
          value={`${ratio.toFixed(1)}%`}
          tone={ratio > 0 && ratio < 100 ? 'warn' : 'default'}
        />
      </div>

      {/* Valve opening ratio is easier to read as a bar than a number alone. */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Valve opening</span>
          <span className="font-mono tabular-nums text-slate-400">{ratio.toFixed(1)}%</span>
        </div>
        <div
          className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-ink-800"
          role="meter"
          aria-valuenow={Math.round(ratio)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Valve opening ratio"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              ratio >= 100 ? 'bg-emerald-400' : ratio > 0 ? 'bg-amber-400' : 'bg-slate-600'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, ratio))}%` }}
          />
        </div>
      </div>

      {/* Raw per-task output */}
      <details className="group rounded-xl border border-ink-700/70 bg-ink-800/40">
        <summary className="cursor-pointer list-none px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 transition hover:text-slate-200">
          Per-task model output
          <span className="float-right text-slate-600 transition group-open:rotate-180">▾</span>
        </summary>
        <div className="border-t border-ink-700/70 px-4 py-3">
          <dl className="space-y-2 text-sm">
            {taskBreakdown(prediction).map((row) => (
              <div key={row.task} className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">
                  <span className="font-mono text-xs text-slate-600">{row.task}</span>{' '}
                  <span className="text-slate-400">{row.name}</span>
                </dt>
                <dd className="font-mono text-sm text-slate-200">{row.value}</dd>
              </div>
            ))}
            {prediction.case_number != null ? (
              <div className="flex items-baseline justify-between gap-3 border-t border-ink-700/70 pt-2">
                <dt className="text-slate-500">Case number</dt>
                <dd className="font-mono text-sm text-slate-200">{prediction.case_number}</dd>
              </div>
            ) : null}
            {prediction.confidence != null ? (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Confidence</dt>
                <dd className="font-mono text-sm text-slate-200">
                  {(prediction.confidence * 100).toFixed(1)}%
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </details>
    </div>
  )
}

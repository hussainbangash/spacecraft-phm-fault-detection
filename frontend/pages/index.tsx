import { useState } from 'react'
import Link from 'next/link'
import Layout from '../components/Layout'
import PredictionForm from '../components/PredictionForm'
import ResultsDisplay from '../components/ResultsDisplay'
import FileUpload from '../components/FileUpload'
import HistoryPanel from '../components/HistoryPanel'
import StreamingPanel from '../components/StreamingPanel'
import { Alert, EmptyState, Panel } from '../components/ui'
import { api, errorMessage } from '../lib/api'
import type { PredictionResult } from '../lib/phm'

export default function Home() {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Bumped whenever a new prediction lands, so the history panel refetches.
  const [historyKey, setHistoryKey] = useState(0)

  const recordPrediction = (result: PredictionResult) => {
    setPrediction(result)
    setHistoryKey((k) => k + 1)
  }

  const handleFileUpload = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await api.post<PredictionResult>('/predict/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      recordPrediction(data)
    } catch (err) {
      setError(errorMessage(err, 'Could not process that file.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <Layout
      title="Diagnostics"
      description="Feed propulsion telemetry through five RandomForest heads to detect an abnormality, classify it, and localise the failing component."
    >
      {error ? (
        <div className="mb-6">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Input + result */}
        <div className="min-w-0 space-y-6">
          <Panel title="Upload telemetry" subtitle="A CSV of one recorded case">
            <FileUpload onUpload={handleFileUpload} loading={uploading} />
          </Panel>

          <Panel
            title="Result"
            subtitle={prediction ? undefined : 'Awaiting input'}
            action={
              prediction ? (
                <button
                  type="button"
                  onClick={() => setPrediction(null)}
                  className="rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-500 hover:text-white"
                >
                  Clear
                </button>
              ) : undefined
            }
          >
            {prediction ? (
              <ResultsDisplay prediction={prediction} />
            ) : (
              <EmptyState
                title="No prediction yet"
                hint="Upload a CSV, replay a test case, or enter sensor values."
              />
            )}
          </Panel>

          <Panel title="Manual input" subtitle="Enter aggregated sensor statistics directly">
            <PredictionForm onPredict={recordPrediction} setError={setError} />
          </Panel>
        </div>

        {/* Side rail */}
        <div className="min-w-0 space-y-6">
          <Panel title="Replay a case" subtitle="Simulate a live sensor feed">
            <StreamingPanel onComplete={() => setHistoryKey((k) => k + 1)} />
          </Panel>

          <Panel
            title="Recent predictions"
            action={
              <Link
                href="/analytics"
                className="text-xs font-semibold text-sky-400 transition hover:text-sky-300"
              >
                Analytics →
              </Link>
            }
          >
            <HistoryPanel refreshKey={historyKey} />
          </Panel>

          <Panel title="The five tasks">
            <ol className="space-y-2.5 text-sm">
              {[
                ['Task 1', 'Is the system normal or abnormal?'],
                ['Task 2', 'Which class of abnormality?'],
                ['Task 3', 'Where is the bubble contamination?'],
                ['Task 4', 'Which solenoid valve failed?'],
                ['Task 5', 'How far open is that valve?'],
              ].map(([task, question]) => (
                <li key={task} className="flex gap-3">
                  <span className="shrink-0 font-mono text-xs text-sky-400">{task}</span>
                  <span className="text-slate-400">{question}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </Layout>
  )
}

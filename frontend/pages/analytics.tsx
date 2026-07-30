import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Layout from '../components/Layout'
import { Alert, EmptyState, Panel, Skeleton, Stat } from '../components/ui'
import { api, errorMessage } from '../lib/api'

interface AnalyticsData {
  total: number
  normal: number
  abnormal: number
  bubble: number
  solenoid: number
  by_source: Record<string, number>
  by_time: Array<{ time: string; count: number }>
}

/* Semantic colours: green reads as healthy, red as faulted. The old palette
   assigned arbitrary blues/oranges, so "Normal" and "Abnormal" carried no meaning. */
const STATUS_COLORS = { Normal: '#34d399', Abnormal: '#fb7185' } as const
const TYPE_COLORS = { Bubble: '#fbbf24', Solenoid: '#f472b6' } as const

/* Shared dark chart styling - Recharts defaults assume a light background. */
const AXIS = { stroke: '#64748b', fontSize: 12 }
const GRID = '#1e2a44'
const TOOLTIP = {
  contentStyle: {
    background: '#0e1526',
    border: '1px solid #1e2a44',
    borderRadius: 12,
    fontSize: 12,
    color: '#e6ecf8',
  },
  itemStyle: { color: '#e6ecf8' },
  labelStyle: { color: '#8b9ab8' },
}

const POLL_MS = 10_000

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await api.get<AnalyticsData>('/api/analytics/stats')
      setData(res.data)
      setError(null)
    } catch (err) {
      setError(errorMessage(err, 'Could not load analytics.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    let id: ReturnType<typeof setInterval> | null = null
    // Only poll while the tab is visible; a hidden tab polling every few seconds
    // is wasted work on both the browser and the backend.
    const start = () => {
      if (id === null) id = setInterval(() => void load(), POLL_MS)
    }
    const stop = () => {
      if (id !== null) {
        clearInterval(id)
        id = null
      }
    }
    const onVisibility = () => {
      if (document.hidden) stop()
      else {
        void load()
        start()
      }
    }
    if (!document.hidden) start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [load])

  const statusData = [
    { name: 'Normal', value: data?.normal ?? 0 },
    { name: 'Abnormal', value: data?.abnormal ?? 0 },
  ]
  const typeData = [
    { name: 'Bubble', value: data?.bubble ?? 0 },
    { name: 'Solenoid', value: data?.solenoid ?? 0 },
  ]
  const sourceData = Object.entries(data?.by_source ?? {}).map(([name, value]) => ({ name, value }))
  const total = data?.total ?? 0
  const faults = (data?.bubble ?? 0) + (data?.solenoid ?? 0)
  const abnormalPct = total > 0 ? Math.round(((data?.abnormal ?? 0) / total) * 100) : 0

  return (
    <Layout
      title="Analytics"
      description={`Aggregated results across every recorded prediction. Refreshes every ${POLL_MS / 1000}s while this tab is open.`}
    >
      {error ? (
        <div className="mb-6">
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
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total predictions" value={total} />
            <Stat label="Normal" value={data?.normal ?? 0} tone="good" />
            <Stat
              label="Abnormal"
              value={data?.abnormal ?? 0}
              tone="bad"
              hint={total > 0 ? `${abnormalPct}% of all runs` : undefined}
            />
            <Stat label="Faults localised" value={faults} tone="warn" />
          </div>

          {total === 0 ? (
            <div className="mt-6">
              <Panel title="No data yet">
                <EmptyState
                  title="Nothing has been predicted yet"
                  hint="Run a prediction on the Diagnostics page and the charts will fill in."
                />
              </Panel>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Panel title="Normal vs abnormal">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={92}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]}
                        />
                      ))}
                    </Pie>
                    <Tooltip {...TOOLTIP} />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="mt-2 flex justify-center gap-5 text-xs">
                  {statusData.map((s) => (
                    <li key={s.name} className="flex items-center gap-2 text-slate-400">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: STATUS_COLORS[s.name as keyof typeof STATUS_COLORS] }}
                      />
                      {s.name}
                      <span className="font-mono text-slate-300">{s.value}</span>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel title="Abnormality type">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={typeData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} {...AXIS} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} {...AXIS} />
                    <Tooltip {...TOOLTIP} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={72}>
                      {typeData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={TYPE_COLORS[entry.name as keyof typeof TYPE_COLORS]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Predictions over time">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart
                    data={data?.by_time ?? []}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} {...AXIS} minTickGap={24} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} {...AXIS} />
                    <Tooltip {...TOOLTIP} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#38bdf8"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#38bdf8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="By source">
                {sourceData.length === 0 ? (
                  <EmptyState title="No source breakdown yet" />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={sourceData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} {...AXIS} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} {...AXIS} />
                      <Tooltip {...TOOLTIP} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                      <Bar dataKey="value" fill="#818cf8" radius={[6, 6, 0, 0]} maxBarSize={72} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>
            </div>
          )}
        </>
      )}
    </Layout>
  )
}

import { useState, useEffect } from 'react'
import axios from 'axios'
import Head from 'next/head'
import Link from 'next/link'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

interface AnalyticsData {
  total: number
  normal: number
  abnormal: number
  bubble: number
  solenoid: number
  by_source: Record<string, number>
  by_time: Array<{ time: string; count: number }>
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/analytics/stats')
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 3000) // Refresh every 3 seconds
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading analytics...</div>
      </div>
    )
  }

  const pieData = [
    { name: 'Normal', value: analytics?.normal || 0 },
    { name: 'Abnormal', value: analytics?.abnormal || 0 },
  ]

  const typeData = [
    { name: 'Bubble', value: analytics?.bubble || 0 },
    { name: 'Solenoid', value: analytics?.solenoid || 0 },
  ]

  const sourceData = Object.entries(analytics?.by_source || {}).map(([key, value]) => ({
    name: key,
    value
  }))

  return (
    <>
      <Head>
        <title>Analytics Dashboard - PHM AI Agent</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="text-white hover:underline mb-4 inline-block">← Back to Home</Link>
            <h1 className="text-4xl font-bold text-white mb-2">
              📊 Analytics Dashboard
            </h1>
            <p className="text-white/80">
              Real-time insights and statistics from your predictions
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h3 className="text-gray-600 font-semibold mb-2">Total Predictions</h3>
              <p className="text-4xl font-bold text-purple-600">{analytics?.total || 0}</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h3 className="text-gray-600 font-semibold mb-2">Normal Operations</h3>
              <p className="text-4xl font-bold text-green-600">{analytics?.normal || 0}</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h3 className="text-gray-600 font-semibold mb-2">Abnormal Cases</h3>
              <p className="text-4xl font-bold text-red-600">{analytics?.abnormal || 0}</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h3 className="text-gray-600 font-semibold mb-2">Faults Detected</h3>
              <p className="text-4xl font-bold text-orange-600">{(analytics?.solenoid || 0) + (analytics?.bubble || 0)}</p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Pie Chart - Normal vs Abnormal */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Operation Status Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart - Abnormality Types */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Abnormality Type Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index + 2 % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Line Chart - Predictions Over Time */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Predictions Over Time</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics?.by_time || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="time" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart - By Source */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Predictions by Source</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}





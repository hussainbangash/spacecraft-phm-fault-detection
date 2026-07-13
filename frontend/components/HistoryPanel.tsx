import { useEffect, useState } from 'react'
import axios from 'axios'

interface Prediction {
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

export default function HistoryPanel() {
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/predictions?limit=10')
      setPredictions(response.data)
    } catch (err) {
      console.error('Error fetching history:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusLabel = (task1: number) => {
    return task1 === 0 ? '✅ Normal' : '⚠️ Abnormal'
  }

  if (loading) {
    return <div className="text-center py-4">Loading...</div>
  }

  if (predictions.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        No prediction history yet
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto">
      {predictions.map((pred) => (
        <div key={pred.id} className="bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="font-semibold text-sm">{getStatusLabel(pred.task1)}</span>
            <span className="text-xs text-gray-500">{new Date(pred.created_at).toLocaleString()}</span>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            {pred.task2 === 0 && <div>Type: None</div>}
            {pred.task2 === 2 && <div>Type: Bubble Contamination (Loc: {pred.task3})</div>}
            {pred.task2 === 3 && <div>Type: Solenoid Fault (SV{pred.task4}, {pred.task5.toFixed(1)}%)</div>}
          </div>
        </div>
      ))}
    </div>
  )
}






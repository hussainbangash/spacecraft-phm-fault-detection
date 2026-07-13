import { useState } from 'react'
import axios from 'axios'

export default function StreamingPanel() {
  const [streaming, setStreaming] = useState(false)
  const [status, setStatus] = useState<string>('')
  const [progress, setProgress] = useState(0)

  const startStreaming = async (fileName?: string) => {
    setStreaming(true)
    setStatus('Starting real-time data stream...')
    setProgress(0)

    try {
      // Stream data from a test file
      const testFiles = ['Case178.csv', 'Case179.csv', 'Case180.csv', 'Case181.csv', 'Case182.csv']
      const fileToUse = fileName || testFiles[Math.floor(Math.random() * testFiles.length)]
      
      setStatus(`Streaming data from ${fileToUse}...`)
      
      const response = await axios.post(
        `http://localhost:8000/api/stream/test-data/${fileToUse}`
      )
      
      setStatus(`Completed! Processed ${response.data.total_predictions} predictions`)
      setProgress(100)
      
      // Reset after a moment
      setTimeout(() => {
        setStreaming(false)
        setStatus('')
        setProgress(0)
      }, 3000)
      
    } catch (error: any) {
      setStatus(`Error: ${error.response?.data?.detail || 'Failed to stream data'}`)
      setStreaming(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg border-2 border-purple-200">
        <h3 className="font-bold text-purple-800 mb-2">Real-Time Data Streaming</h3>
        <p className="text-sm text-gray-700 mb-4">
          Simulate real-time sensor data streaming and get instant predictions
        </p>
        
        <button
          onClick={() => startStreaming()}
          disabled={streaming}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed mb-2"
        >
          {streaming ? '🔄 Processing...' : '▶️ Start Real-Time Stream'}
        </button>
        
        <p className="text-xs text-gray-500 text-center">
          Automatically selects random test file from test/data/ folder
        </p>
        
        {status && (
          <div className="mt-4">
            <p className="text-sm text-gray-700">{status}</p>
            {progress > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}


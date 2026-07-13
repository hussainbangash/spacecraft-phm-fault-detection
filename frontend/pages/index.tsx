import { useState } from 'react'
import axios from 'axios'
import Head from 'next/head'
import PredictionForm from '../components/PredictionForm'
import ResultsDisplay from '../components/ResultsDisplay'
import FileUpload from '../components/FileUpload'
import HistoryPanel from '../components/HistoryPanel'
import StreamingPanel from '../components/StreamingPanel'

interface PredictionResult {
  case_number: number | null
  task1_normal_abnormal: number
  task2_abnormality_type: number
  task3_bubble_location: number
  task4_failed_solenoid: number
  task5_opening_ratio: number
  confidence?: number
}

export default function Home() {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = async (file: File) => {
    setLoading(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await axios.post('http://localhost:8000/predict/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setPrediction(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error making prediction')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>PHM AI Agent - Fault Detection System</title>
        <meta name="description" content="AI-powered Prognostics and Health Management System" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
              PHM AI Agent
            </h1>
            <p className="text-xl text-white/90 mb-2">
              Prognostics and Health Management System
            </p>
            <p className="text-sm text-white/70">
              AI-powered real-time fault detection and analysis
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  📤 Upload Sensor Data
                </h2>
                <FileUpload onUpload={handleFileUpload} loading={loading} />
              </div>

              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  ⚡ Real-Time Streaming
                </h2>
                <StreamingPanel />
              </div>

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              {prediction && (
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    📊 Prediction Results
                  </h2>
                  <ResultsDisplay prediction={prediction} />
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  ⌨️ Manual Input
                </h2>
                <PredictionForm 
                  onPredict={setPrediction}
                  setError={setError}
                  setLoading={setLoading}
                />
              </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                📈 Prediction History
              </h2>
              <HistoryPanel />
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                📊 Analytics Dashboard
              </h2>
              <a 
                href="/analytics" 
                className="block w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all font-semibold text-center"
              >
                View Analytics & Charts →
              </a>
              <p className="text-sm text-gray-600 mt-4">
                See detailed graphs and statistics for all predictions
              </p>
            </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}



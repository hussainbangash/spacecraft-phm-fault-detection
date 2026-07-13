import { useState } from 'react'
import axios from 'axios'

interface PredictionFormProps {
  onPredict: (result: any) => void
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export default function PredictionForm({ onPredict, setError, setLoading }: PredictionFormProps) {
  const [formData, setFormData] = useState({
    p1_mean: '',
    p1_std: '',
    p2_mean: '',
    p2_std: '',
    p3_mean: '',
    p3_std: '',
    p4_mean: '',
    p4_std: '',
    p5_mean: '',
    p5_std: '',
    p6_mean: '',
    p6_std: '',
    p7_mean: '',
    p7_std: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('http://localhost:8000/predict/sensors', formData)
      onPredict(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error making prediction')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: parseFloat(e.target.value)
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto p-2">
        {[1, 2, 3, 4, 5, 6, 7].map(sensor => (
          <div key={sensor} className="space-y-2 bg-purple-50 p-3 rounded">
            <label className="text-sm font-semibold text-purple-800">
              Sensor P{sensor}
            </label>
            <input
              type="number"
              step="0.001"
              name={`p${sensor}_mean`}
              placeholder="Mean"
              value={formData[`p${sensor}_mean` as keyof typeof formData]}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-purple-300 rounded focus:outline-none focus:border-purple-600"
              required
            />
            <input
              type="number"
              step="0.001"
              name={`p${sensor}_std`}
              placeholder="Std Dev"
              value={formData[`p${sensor}_std` as keyof typeof formData]}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-purple-300 rounded focus:outline-none focus:border-purple-600"
              required
            />
          </div>
        ))}
      </div>
      
      <button
        type="submit"
        className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors font-semibold"
      >
        🔮 Make Prediction
      </button>
    </form>
  )
}






interface PredictionResult {
  case_number: number | null
  task1_normal_abnormal: number
  task2_abnormality_type: number
  task3_bubble_location: number
  task4_failed_solenoid: number
  task5_opening_ratio: number
  confidence?: number
}

interface ResultsDisplayProps {
  prediction: PredictionResult
}

export default function ResultsDisplay({ prediction }: ResultsDisplayProps) {
  const getTask1Status = () => {
    return prediction.task1_normal_abnormal === 0 ? '✅ Normal' : '⚠️ Abnormal'
  }

  const getTask2Status = () => {
    switch(prediction.task2_abnormality_type) {
      case 0: return 'None'
      case 2: return '🫧 Bubble Contamination'
      case 3: return '⚙️ Solenoid Valve Fault'
      default: return 'Unknown'
    }
  }

  const getTask3Location = () => {
    const locations = ['None', 'BP1', 'BP2', 'BP3', 'BP4', 'BP5', 'BP6', 'BP7', 'BV1']
    return locations[prediction.task3_bubble_location] || 'Unknown'
  }

  const getTask4Solenoid = () => {
    return prediction.task4_failed_solenoid === 0 ? 'None' : `SV${prediction.task4_failed_solenoid}`
  }

  const getStatusColor = () => {
    if (prediction.task1_normal_abnormal === 0) return 'bg-green-500'
    if (prediction.task2_abnormality_type === 2) return 'bg-blue-500'
    return 'bg-red-500'
  }

  return (
    <div className="space-y-4">
      <div className={`${getStatusColor()} text-white p-4 rounded-lg text-center font-bold text-xl`}>
        {getTask1Status()}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Abnormality Type</h3>
          <p className="text-gray-900 font-bold">{getTask2Status()}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Bubble Location</h3>
          <p className="text-gray-900 font-bold">{getTask3Location()}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Failed Solenoid</h3>
          <p className="text-gray-900 font-bold">{getTask4Solenoid()}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Opening Ratio</h3>
          <p className="text-gray-900 font-bold">{prediction.task5_opening_ratio.toFixed(1)}%</p>
        </div>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-semibold text-purple-800 mb-2">Task Breakdown:</h4>
        <ul className="text-sm text-purple-700 space-y-1">
          <li>• Task 1: {prediction.task1_normal_abnormal === 0 ? 'Normal' : 'Abnormal'}</li>
          <li>• Task 2: Abnormality Type = {prediction.task2_abnormality_type}</li>
          <li>• Task 3: Bubble Location = {prediction.task3_bubble_location}</li>
          <li>• Task 4: Failed Solenoid = {prediction.task4_failed_solenoid}</li>
          <li>• Task 5: Opening Ratio = {prediction.task5_opening_ratio.toFixed(1)}%</li>
        </ul>
      </div>
    </div>
  )
}






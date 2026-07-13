import { useRef } from 'react'

interface FileUploadProps {
  onUpload: (file: File) => void
  loading: boolean
}

export default function FileUpload({ onUpload, loading }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUpload(file)
    }
  }

  return (
    <div className="space-y-4">
      <div 
        className="border-2 border-dashed border-purple-400 rounded-lg p-8 text-center cursor-pointer hover:border-purple-600 transition-colors"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          disabled={loading}
        />
        
        {loading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 mb-4"></div>
            <p className="text-gray-600">Processing...</p>
          </div>
        ) : (
          <>
            <div className="text-6xl mb-4">📁</div>
            <p className="text-lg font-semibold text-gray-700 mb-2">
              Click to upload CSV file
            </p>
            <p className="text-sm text-gray-500">
              Upload sensor data from spacecraft
            </p>
          </>
        )}
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded p-4">
        <p className="text-sm text-gray-700">
          <strong>Required format:</strong> CSV with columns TIME, P1, P2, P3, P4, P5, P6, P7
        </p>
      </div>
    </div>
  )
}






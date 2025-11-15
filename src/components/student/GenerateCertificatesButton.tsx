'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function GenerateCertificatesButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    
    try {
      const res = await fetch('/api/certificates/check-and-generate', {
        method: 'POST',
      })

      const data = await res.json()

      if (res.ok) {
        if (data.generated > 0) {
          toast.success(`${data.generated} certificate(s) generated successfully!`)
          router.refresh()
        } else {
          toast.error('No new certificates to generate')
        }

        if (data.errors && data.errors.length > 0) {
          console.error('Certificate generation errors:', data.errors)
          toast.error(`Failed to generate ${data.errors.length} certificate(s)`)
        }
      } else {
        toast.error(data.error || 'Failed to generate certificates')
      }
    } catch (error) {
      console.error('Generate error:', error)
      toast.error('Failed to generate certificates')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={loading}
      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Generating...
        </span>
      ) : (
        'Generate Certificates'
      )}
    </button>
  )
}
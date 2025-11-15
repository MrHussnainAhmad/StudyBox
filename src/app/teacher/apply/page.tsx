'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import ImageUploader from '@/components/upload/ImageUploader'

export default function TeacherApplyPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    cvUrl: '',
    certificateUrls: [] as string[],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.cvUrl) {
      toast.error('Please upload your CV')
      return
    }

    if (formData.certificateUrls.length === 0) {
      toast.error('Please upload at least one certificate')
      return
    }

    setLoading(true)

    const res = await fetch('/api/teacher/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    setLoading(false)

    if (res.ok) {
      toast.success('Application submitted! Waiting for admin approval.')
      router.push('/teacher/pending-approval')
    } else {
      const data = await res.json()
      toast.error(data.error || 'Failed to submit application')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Teacher Application</h1>
        <p className="text-gray-600 mb-8">Upload your credentials to become a teacher</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CV / Resume *
            </label>
            <ImageUploader
              onUploadComplete={(url) => setFormData({ ...formData, cvUrl: url })}
              currentImage={formData.cvUrl}
              folder="teacher-cvs"
              label={formData.cvUrl ? 'Change CV' : 'Upload CV (PDF/Image)'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Skill Certificates * (Min 1)
            </label>
            <ImageUploader
              onUploadComplete={(url) => setFormData({ ...formData, certificateUrls: [...formData.certificateUrls, url] })}
              folder="teacher-certificates"
              label="Upload Certificate"
            />
            {formData.certificateUrls.length > 0 && (
              <div className="mt-4 space-y-2">
                {formData.certificateUrls.map((url, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Certificate {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => setFormData({
                        ...formData,
                        certificateUrls: formData.certificateUrls.filter((_, i) => i !== index)
                      })}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  )
}
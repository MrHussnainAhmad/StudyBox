'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Image from 'next/image'

export default function TeacherApplicationsList({ applications }: { applications: any[] }) {
  const router = useRouter()
  const [processing, setProcessing] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null)

  const handleApprove = async (applicationId: string) => {
    setProcessing(applicationId)

    const res = await fetch('/api/admin/teacher-applications/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId }),
    })

    setProcessing(null)

    if (res.ok) {
      toast.success('Teacher approved successfully!')
      router.refresh()
    } else {
      const data = await res.json()
      toast.error(data.error || 'Failed to approve')
    }
  }

  const handleReject = async (applicationId: string) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }

    setProcessing(applicationId)

    const res = await fetch('/api/admin/teacher-applications/reject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, reason: rejectionReason }),
    })

    setProcessing(null)

    if (res.ok) {
      toast.success('Application rejected')
      setShowRejectModal(null)
      setRejectionReason('')
      router.refresh()
    } else {
      const data = await res.json()
      toast.error(data.error || 'Failed to reject')
    }
  }

  return (
    <>
      <div className="space-y-6">
        {applications.map((app) => (
          <div key={app.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{app.user.name}</h3>
                <p className="text-sm text-gray-600">{app.user.email}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Submitted: {new Date(app.submittedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">CV / Resume</label>
                <a
                  href={app.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View CV
                </a>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Skill Certificates ({app.certificateUrls.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {app.certificateUrls.map((url: string, idx: number) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition text-sm"
                    >
                      Certificate {idx + 1}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleApprove(app.id)}
                disabled={processing === app.id}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold disabled:opacity-50"
              >
                {processing === app.id ? 'Approving...' : 'Approve'}
              </button>
              <button
                onClick={() => setShowRejectModal(app.id)}
                disabled={processing === app.id}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Application</h3>
            <textarea
              placeholder="Provide reason for rejection..."
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(null)
                  setRejectionReason('')
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(showRejectModal)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
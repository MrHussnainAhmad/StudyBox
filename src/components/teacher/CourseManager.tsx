'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Link from 'next/link'
import VideoUploader from '@/components/video/VideoUploader'

export default function CourseManager({ course }: { course: any }) {
  const router = useRouter()
  const [showAddVideo, setShowAddVideo] = useState(false)
  const [videoData, setVideoData] = useState({
    title: '',
    description: '',
    muxAssetId: '',
  })
  const [polling, setPolling] = useState(false)

  // Poll Mux for processing videos
  useEffect(() => {
    const processingVideos = course.videos.filter((v: any) => v.status === 'PROCESSING')
    
    if (processingVideos.length > 0) {
      setPolling(true)
      const interval = setInterval(async () => {
        for (const video of processingVideos) {
          if (video.muxAssetId) {
            try {
              const res = await fetch(`/api/mux/check-status/${video.muxAssetId}`)
              const data = await res.json()
              
              if (data.status === 'READY') {
                toast.success(`Video "${video.title}" is ready!`)
                router.refresh()
              } else if (data.status === 'ERROR') {
                toast.error(`Video "${video.title}" failed to process`)
                router.refresh()
              }
            } catch (error) {
              console.error('Polling error:', error)
            }
          }
        }
      }, 5000)

      return () => {
        clearInterval(interval)
        setPolling(false)
      }
    }
  }, [course.videos, router])

  const handleVideoUploadComplete = (assetId: string) => {
    setVideoData({ ...videoData, muxAssetId: assetId })
  }

  const handleAddVideo = async () => {
    if (!videoData.title || !videoData.muxAssetId) {
      toast.error('Please fill in all fields and upload a video')
      return
    }

    const res = await fetch(`/api/courses/${course.id}/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: videoData.title,
        description: videoData.description,
        order: course.videos.length + 1,
        muxAssetId: videoData.muxAssetId,
        provider: 'MUX',
      }),
    })

    if (res.ok) {
      const data = await res.json()
      toast.success(data.message || 'Video added! Processing in background.')
      setShowAddVideo(false)
      setVideoData({ title: '', description: '', muxAssetId: '' })
      router.refresh()
    } else {
      const data = await res.json()
      toast.error(data.error || 'Failed to add video')
    }
  }

  const handleSubmitForApproval = async () => {
    if (course.videos.length === 0) {
      toast.error('Add at least one video before submitting')
      return
    }

    const readyVideos = course.videos.filter((v: any) => v.status === 'READY').length
    if (readyVideos === 0) {
      toast.error('Wait for videos to finish processing')
      return
    }

    if (confirm('Are you sure you want to request deletion for this course? This action cannot be undone.')) {
      const res = await fetch(`/api/courses/${course.id}/submit`, {
        method: 'POST',
      })

      if (res.ok) {
        toast.success('Course submitted for approval!')
        router.push('/teacher')
      } else {
        toast.error('Failed to submit course')
      }
    }
  }

  const handleDeleteRequest = async () => {
    if (confirm('Are you sure you want to request deletion for this course? This will notify the admin for approval.')) {
      const res = await fetch(`/api/teacher/courses/${course.id}/request-deletion`, {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Deletion request submitted. An admin will review it shortly.');
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to submit deletion request.');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PROCESSING: 'bg-yellow-100 text-yellow-800',
      READY: 'bg-green-100 text-green-800',
      ERROR: 'bg-red-100 text-red-800',
    }
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    if (status === 'PROCESSING') {
      return (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )
    }
    if (status === 'READY') {
      return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      )
    }
    return null
  }

  const canSubmit = course.videos.length > 0 && 
                    course.videos.some((v: any) => v.status === 'READY') &&
                    !course.adminApproved &&
                    !course.rejectedAt

  return (
    <div>
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
          <div className="flex items-center gap-4 mt-4">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
              course.adminApproved 
                ? 'bg-green-100 text-green-800' 
                : course.rejectedAt 
                ? 'bg-red-100 text-red-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {course.adminApproved ? 'Approved' : course.rejectedAt ? 'Rejected' : 'Draft'}
            </span>
            {course.published && <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">Published</span>}
          </div>
        </div>

        {canSubmit && (
          <button
            onClick={handleSubmitForApproval}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold shadow-lg"
          >
            Submit for Approval
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Course Videos ({course.videos.length})</h2>
              {polling && (
                <div className="flex items-center gap-2 text-sm text-yellow-600">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Checking status...
                </div>
              )}
            </div>
            
            {course.videos.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No videos added yet. Add your first video below.
              </div>
            ) : (
              <div className="space-y-3">
                {course.videos.map((video: any, index: number) => (
                  <div key={video.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4 flex-1">
                      <span className="text-lg font-semibold text-gray-400">{index + 1}</span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{video.title}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${getStatusBadge(video.status)}`}>
                            {getStatusIcon(video.status)}
                            {video.status}
                          </span>
                          {video.status === 'READY' && (
                            <span className="text-sm text-gray-600">
                              {Math.floor(video.duration / 60)}min
                            </span>
                          )}
                          {video.status === 'ERROR' && (
                            <span className="text-xs text-red-600">Failed to process</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {video.status === 'READY' && (
                      <Link
                        href={`/teacher/courses/${course.id}/videos/${video.id}/quiz`}
                        className="px-4 py-2 text-sm bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition font-medium"
                      >
                        {video.quiz ? 'Edit Quiz' : 'Add Quiz'}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAddVideo(!showAddVideo)}
              className="mt-6 w-full px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
            >
              {showAddVideo ? 'Cancel' : '+ Add Video'}
            </button>

            {showAddVideo && (
              <div className="mt-6 p-6 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4">Add New Video</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Video title"
                    value={videoData.title}
                    onChange={(e) => setVideoData({ ...videoData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300"
                  />
                  <textarea
                    placeholder="Video description (optional)"
                    value={videoData.description}
                    onChange={(e) => setVideoData({ ...videoData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300"
                    rows={3}
                  />
                  <VideoUploader onUploadComplete={handleVideoUploadComplete} />
                  {videoData.muxAssetId && (
                    <button
                      onClick={handleAddVideo}
                      className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                    >
                      Save Video (Will Process in Background)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Course Details</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600">Type:</span>
                <span className="ml-2 font-semibold">{course.type}</span>
              </div>
              {course.type === 'PAID' && (
                <div>
                  <span className="text-gray-600">Price:</span>
                  <span className="ml-2 font-semibold">${course.price}</span>
                </div>
              )}
              <div>
                <span className="text-gray-600">Duration:</span>
                <span className="ml-2 font-semibold">{course.durationDays} days</span>
              </div>
              <div>
                <span className="text-gray-600">Total Videos:</span>
                <span className="ml-2 font-semibold">{course.videos.length}</span>
              </div>
              <div>
                <span className="text-gray-600">Ready Videos:</span>
                <span className="ml-2 font-semibold text-green-600">
                  {course.videos.filter((v: any) => v.status === 'READY').length}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Processing:</span>
                <span className="ml-2 font-semibold text-yellow-600">
                  {course.videos.filter((v: any) => v.status === 'PROCESSING').length}
                </span>
              </div>
            </div>
            <button
              onClick={handleDeleteRequest}
              className="mt-6 w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
            >
              Request Deletion
            </button>
          </div>

          {polling && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Videos Processing
              </h3>
              <p className="text-sm text-blue-800">
                Checking Mux every 5 seconds. Videos typically take 30-60 seconds to process.
              </p>
            </div>
          )}

          {canSubmit && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4">
              <h3 className="font-semibold text-green-900 mb-2">✓ Ready to Submit</h3>
              <p className="text-sm text-green-800 mb-4">
                Your course has videos ready. Click "Submit for Approval" to send it to admin review.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
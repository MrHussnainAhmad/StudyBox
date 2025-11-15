'use client'

import { useState, useRef } from 'react'
import toast from 'react-hot-toast'

interface VideoUploaderProps {
  onUploadComplete: (uploadId: string) => void
  onUploadError?: (error: string) => void
}

export default function VideoUploader({ onUploadComplete, onUploadError }: VideoUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadData, setUploadData] = useState<{ uploadId: string; url: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initializeUpload = async () => {
    try {
      const res = await fetch('/api/mux/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corsOrigin: window.location.origin }),
      })

      const data = await res.json()

      if (!res.ok) {
        console.error('Upload init error:', data)
        throw new Error(data.error || data.details || 'Failed to initialize upload')
      }

      setUploadData({ uploadId: data.uploadId, url: data.url })
      fileInputRef.current?.click()
    } catch (error: any) {
      console.error('Upload initialization error:', error)
      toast.error(error.message || 'Failed to initialize upload')
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !uploadData) return

    if (!file.type.startsWith('video/')) {
      toast.error('Please select a video file')
      return
    }

    if (file.size > 2 * 1024 * 1024 * 1024) {
      toast.error('Video file must be less than 2GB')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status === 200 || xhr.status === 201) {
        toast.success('Video uploaded! Processing in background...')
        onUploadComplete(uploadData.uploadId)
        setUploading(false)
        setUploadProgress(0)
        setUploadData(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
      } else {
        toast.error('Upload failed')
        setUploading(false)
      }
    })

    xhr.addEventListener('error', () => {
      toast.error('Upload failed')
      if (onUploadError) onUploadError('Network error')
      setUploading(false)
    })

    xhr.open('PUT', uploadData.url)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.send(file)
  }

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!uploading ? (
        <>
          <button
            onClick={initializeUpload}
            type="button"
            className="w-full py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
          >
            Select Video File
          </button>
          <div className="mt-4 text-xs text-gray-500 text-center">
            <p>Supported: MP4, MOV, AVI, WebM | Max: 2GB</p>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Uploading...</span>
            <span className="text-sm font-semibold text-primary-600">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-primary-600 h-3 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
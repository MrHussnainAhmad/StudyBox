'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface ImageUploaderProps {
  onUploadComplete: (url: string) => void
  currentImage?: string
  folder?: string
  label?: string
  aspectRatio?: string
}

export default function ImageUploader({
  onUploadComplete,
  currentImage,
  folder = 'general',
  label = 'Upload Image',
  aspectRatio,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(currentImage || '')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      const res = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        console.error('Upload error:', data)
        throw new Error(data.error || 'Upload failed')
      }

      const imageUrl = data.secure_url || data.url
      
      if (!imageUrl) {
        throw new Error('No image URL in response')
      }

      setPreview(imageUrl)
      onUploadComplete(imageUrl)
      toast.success('Image uploaded successfully!')
    } catch (error: any) {
      console.error('Upload error:', error)
      toast.error(error.message || 'Failed to upload image')
    } finally {
      setUploading(false)
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? 'Uploading...' : label}
      </button>

      {aspectRatio && (
        <p className="text-xs text-gray-500 mt-1">Recommended ratio: {aspectRatio}</p>
      )}

      {preview && (
        <div className="mt-4 relative rounded-lg overflow-hidden border border-gray-200">
          <Image
            src={preview}
            alt="Preview"
            width={400}
            height={aspectRatio === '16:9' ? 225 : 400}
            className="w-full h-auto object-cover"
          />
        </div>
      )}
    </div>
  )
}
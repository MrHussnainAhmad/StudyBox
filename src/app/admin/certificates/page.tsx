'use client'

import { useState, useEffect } from 'react'
import ImageUploader from '@/components/upload/ImageUploader'
import toast from 'react-hot-toast'
import Image from 'next/image'

export default function CertificateAssetsPage() {
  const [assets, setAssets] = useState<any[]>([])

  useEffect(() => {
    fetchAssets()
  }, [])

  const fetchAssets = async () => {
    const res = await fetch('/api/admin/certificate-assets')
    if (res.ok) {
      const data = await res.json()
      setAssets(data)
    }
  }

  const handleUpload = async (url: string, type: string, name: string) => {
    const res = await fetch('/api/admin/certificate-assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, type, name }),
    })

    if (res.ok) {
      toast.success('Asset uploaded!')
      fetchAssets()
    } else {
      toast.error('Failed to upload asset')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this asset?')) return

    const res = await fetch(`/api/admin/certificate-assets/${id}`, {
      method: 'DELETE',
    })

    if (res.ok) {
      toast.success('Asset deleted')
      fetchAssets()
    } else {
      toast.error('Failed to delete')
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Certificate Assets</h1>
        <p className="text-gray-600 mt-2">Manage logos and signatures for certificates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-bold text-gray-900 mb-4">StudyBox Logo</h3>
          <ImageUploader
            onUploadComplete={(url) => handleUpload(url, 'STUDYBOX_LOGO', 'StudyBox Logo')}
            folder="certificate-assets"
            label="Upload Logo"
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-bold text-gray-900 mb-4">Admin Signature</h3>
          <ImageUploader
            onUploadComplete={(url) => handleUpload(url, 'ADMIN_SIGNATURE', 'Admin Signature')}
            folder="certificate-assets"
            label="Upload Signature"
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-bold text-gray-900 mb-4">Collaborator Logo</h3>
          <ImageUploader
            onUploadComplete={(url) => handleUpload(url, 'COLLABORATOR_LOGO', 'Collaborator Logo')}
            folder="certificate-assets"
            label="Upload Logo"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Uploaded Assets</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
          {assets.map((asset) => (
            <div key={asset.id} className="border border-gray-200 rounded-lg p-4">
              <div className="relative h-32 bg-gray-100 rounded-lg mb-3">
                <Image src={asset.url} alt={asset.name} fill className="object-contain p-2" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">{asset.name}</p>
              <p className="text-xs text-gray-500 mb-3">{asset.type}</p>
              <button
                onClick={() => handleDelete(asset.id)}
                className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-semibold"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
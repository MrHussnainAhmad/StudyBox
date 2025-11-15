import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import mux from '@/lib/mux'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ assetId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { assetId } = await params

    // First check if it's an upload ID
    try {
      const upload = await mux.video.uploads.retrieve(assetId)
      
      if (!upload.asset_id) {
        return NextResponse.json({ status: 'UPLOADING' })
      }

      // Get actual asset
      const asset = await mux.video.assets.retrieve(upload.asset_id)

      // Update DB with asset ID
      await prisma.video.updateMany({
        where: { muxAssetId: assetId },
        data: { muxAssetId: upload.asset_id },
      })

      if (asset.status === 'ready' && asset.playback_ids?.length > 0) {
        await prisma.video.updateMany({
          where: { muxAssetId: upload.asset_id },
          data: {
            muxPlaybackId: asset.playback_ids[0].id,
            duration: Math.round(asset.duration || 0),
            status: 'READY',
          },
        })
        return NextResponse.json({ status: 'READY' })
      }

      if (asset.status === 'errored') {
        await prisma.video.updateMany({
          where: { muxAssetId: upload.asset_id },
          data: { status: 'ERROR' },
        })
        return NextResponse.json({ status: 'ERROR' })
      }

      return NextResponse.json({ status: 'PROCESSING' })

    } catch (error: any) {
      // Not an upload ID, try as asset ID
      const asset = await mux.video.assets.retrieve(assetId)

      if (asset.status === 'ready' && asset.playback_ids?.length > 0) {
        await prisma.video.updateMany({
          where: { muxAssetId: assetId },
          data: {
            muxPlaybackId: asset.playback_ids[0].id,
            duration: Math.round(asset.duration || 0),
            status: 'READY',
          },
        })
        return NextResponse.json({ status: 'READY' })
      }

      return NextResponse.json({ status: 'PROCESSING' })
    }
  } catch (error: any) {
    console.error('Status check error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
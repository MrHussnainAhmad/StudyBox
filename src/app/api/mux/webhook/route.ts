import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const body = await req.text()
    const signature = req.headers.get('mux-signature')

    // Skip signature verification for development (enable in production)
    // if (process.env.MUX_WEBHOOK_SECRET && signature) {
    //   // Verify signature
    // }

    const event = JSON.parse(body)
    console.log('Mux webhook event:', event.type)

    // Handle video.asset.ready event
    if (event.type === 'video.asset.ready') {
      const assetId = event.data.id
      const playbackIds = event.data.playback_ids
      const duration = event.data.duration

      console.log('Asset ready:', assetId, 'Playback IDs:', playbackIds)

      if (playbackIds && playbackIds.length > 0) {
        const playbackId = playbackIds[0].id

        // Update video with playback ID and mark as READY
        const updated = await prisma.video.updateMany({
          where: { muxAssetId: assetId },
          data: {
            muxPlaybackId: playbackId,
            duration: Math.round(duration || 0),
            status: 'READY',
          },
        })

        console.log('Updated videos:', updated.count)
      }
    }

    // Handle video.asset.created (for progress tracking)
    if (event.type === 'video.asset.created') {
      const assetId = event.data.id
      console.log('Asset created:', assetId)
      
      await prisma.video.updateMany({
        where: { muxAssetId: assetId },
        data: {
          uploadProgress: 50, // Asset created means upload complete, now processing
        },
      })
    }

    // Handle video.asset.errored event
    if (event.type === 'video.asset.errored') {
      const assetId = event.data.id
      const errors = event.data.errors || {}
      
      console.error('Mux asset error:', assetId, errors)

      await prisma.video.updateMany({
        where: { muxAssetId: assetId },
        data: {
          status: 'ERROR',
          errorMessage: JSON.stringify(errors),
        },
      })
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 })
  }
}
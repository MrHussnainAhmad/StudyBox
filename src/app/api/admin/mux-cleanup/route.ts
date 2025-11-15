import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const Mux = (await import('@mux/mux-node')).default
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID!,
      tokenSecret: process.env.MUX_TOKEN_SECRET!,
    })

    // List all assets
    const assets = await mux.video.assets.list({ limit: 100 })
    
    let deleted = 0
    for (const asset of assets) {
      try {
        await mux.video.assets.delete(asset.id)
        deleted++
      } catch (error) {
        console.error(`Failed to delete asset ${asset.id}:`, error)
      }
    }

    // Also delete uploads
    const uploads = await mux.video.uploads.list({ limit: 100 })
    
    for (const upload of uploads) {
      try {
        await mux.video.uploads.cancel(upload.id)
      } catch (error) {
        console.error(`Failed to cancel upload ${upload.id}:`, error)
      }
    }

    return NextResponse.json({ 
      success: true, 
      deletedAssets: deleted,
      deletedUploads: uploads.length,
      message: `Cleaned up ${deleted} assets and ${uploads.length} uploads` 
    })

  } catch (error: any) {
    console.error('Cleanup error:', error)
    return NextResponse.json({ 
      error: 'Cleanup failed',
      details: error.message 
    }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const Mux = (await import('@mux/mux-node')).default
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID!,
      tokenSecret: process.env.MUX_TOKEN_SECRET!,
    })

    const assets = await mux.video.assets.list({ limit: 100 })
    const uploads = await mux.video.uploads.list({ limit: 100 })

    return NextResponse.json({ 
      totalAssets: assets.length,
      totalUploads: uploads.length,
      limit: 10,
      remaining: 10 - assets.length,
      assets: assets.map((a: any) => ({
        id: a.id,
        status: a.status,
        duration: a.duration,
        created_at: a.created_at,
      })),
    })

  } catch (error: any) {
    console.error('List error:', error)
    return NextResponse.json({ 
      error: 'Failed to list assets',
      details: error.message 
    }, { status: 500 })
  }
}
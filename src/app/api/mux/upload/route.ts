import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Dynamic import to avoid issues
let mux: any

async function getMuxClient() {
  if (!mux) {
    const Mux = (await import('@mux/mux-node')).default
    mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID!,
      tokenSecret: process.env.MUX_TOKEN_SECRET!,
    })
  }
  return mux
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check Mux credentials
    if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
      console.error('Missing Mux credentials')
      return NextResponse.json({ 
        error: 'Mux not configured',
        details: 'MUX_TOKEN_ID or MUX_TOKEN_SECRET is missing'
      }, { status: 500 })
    }

    const { corsOrigin } = await req.json()

    const muxClient = await getMuxClient()

    const upload = await muxClient.video.uploads.create({
      new_asset_settings: {
        playback_policy: ['public'],
        encoding_tier: 'baseline',
      },
      cors_origin: corsOrigin || process.env.NEXT_PUBLIC_APP_URL,
    })

    return NextResponse.json({
      uploadId: upload.id,
      url: upload.url,
    })
  } catch (error: any) {
    console.error('Mux upload error:', error)
    return NextResponse.json({ 
      error: 'Failed to create upload',
      details: error.message || String(error)
    }, { status: 500 })
  }
}
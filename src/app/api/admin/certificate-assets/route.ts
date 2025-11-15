import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const assets = await prisma.certificateAsset.findMany({
      orderBy: { uploadedAt: 'desc' },
    })
    return NextResponse.json(assets)
  } catch (error) {
    console.error('Assets fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { url, type, name } = await req.json()

    await prisma.certificateAsset.create({
      data: { url, type, name },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Asset upload error:', error)
    return NextResponse.json({ error: 'Failed to upload asset' }, { status: 500 })
  }
}
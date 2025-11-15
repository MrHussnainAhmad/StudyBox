import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const videoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  order: z.number().min(1),
  muxAssetId: z.string(),
  provider: z.enum(['MUX', 'API_VIDEO']).default('MUX'),
})

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId } = await params

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    })

    if (!course || course.teacherId !== session.user.id) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = videoSchema.parse(body)

    // Save video immediately with PROCESSING status
    const video = await prisma.video.create({
      data: {
        courseId,
        title: data.title,
        description: data.description,
        order: data.order,
        duration: 0,
        provider: data.provider,
        muxAssetId: data.muxAssetId,
        status: 'PROCESSING', // Will be updated by webhook
      },
    })

    return NextResponse.json({ 
      success: true, 
      videoId: video.id,
      message: 'Video added! Processing in background...' 
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Video creation error:', error)
    return NextResponse.json({ error: 'Failed to add video' }, { status: 500 })
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params

    const videos = await prisma.video.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      include: {
        quiz: true,
      },
    })

    return NextResponse.json(videos)
  } catch (error) {
    console.error('Videos fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}
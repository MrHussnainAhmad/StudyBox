import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const commentSchema = z.object({
  content: z.string().min(1).max(500),
  parentId: z.string().optional(),
})

export async function POST(
  req: Request,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { videoId } = await params
    const body = await req.json()
    const data = commentSchema.parse(body)

    const comment = await prisma.comment.create({
      data: {
        videoId,
        userId: session.user.id,
        content: data.content,
        parentId: data.parentId || null,
      },
      include: {
        user: {
          select: { name: true, image: true, role: true },
        },
      },
    })

    return NextResponse.json(comment)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Comment error:', error)
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    const { videoId } = await params

    const comments = await prisma.comment.findMany({
      where: {
        videoId,
        parentId: null,
      },
      include: {
        user: {
          select: { name: true, image: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Fetch replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await prisma.comment.findMany({
          where: { parentId: comment.id },
          include: {
            user: {
              select: { name: true, image: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        })
        return { ...comment, replies }
      })
    )

    return NextResponse.json(commentsWithReplies)
  } catch (error) {
    console.error('Comments fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
  }
}
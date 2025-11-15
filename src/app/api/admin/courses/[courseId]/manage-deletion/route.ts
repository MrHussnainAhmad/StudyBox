import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import mux from '@/lib/mux'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { approve } = await req.json()
  const { courseId } = await params // ✅ Await params here

  const course = await prisma.course.findUnique({
    where: { id: courseId }, // ✅ Use unwrapped courseId
    include: {
      videos: true,
    },
  })

  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }

  if (approve) {
    // Delete Mux assets
    for (const video of course.videos) {
      if (video.muxAssetId) {
        try {
          await mux.video.assets.delete(video.muxAssetId)
        } catch (error) {
          console.error(`Failed to delete Mux asset ${video.muxAssetId}:`, error)
          // Continue to delete the course even if Mux asset deletion fails
        }
      }
    }

    await prisma.course.delete({
      where: { id: courseId }, // ✅ Use unwrapped courseId
    })
  } else {
    await prisma.course.update({
      where: { id: courseId }, // ✅ Use unwrapped courseId
      data: { status: 'DRAFT' },
    })
  }

  return NextResponse.json({ message: 'Action successful' })
}
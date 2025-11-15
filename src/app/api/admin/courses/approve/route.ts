import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId, discount } = await req.json()

    await prisma.course.update({
      where: { id: courseId },
      data: {
        adminApproved: true,
        published: true,
        discount: discount || 0,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Approve course error:', error)
    return NextResponse.json({ error: 'Failed to approve course' }, { status: 500 })
  }
}
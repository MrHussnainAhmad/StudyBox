import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  image: z.string().url().optional(),
  dateOfBirth: z.string().optional(),
  fatherName: z.string().optional(),
  bio: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).optional(),
})

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = updateProfileSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Password change logic
    if (data.currentPassword && data.newPassword) {
      const isValid = await bcrypt.compare(data.currentPassword, user.password)
      if (!isValid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
      }
      data.newPassword = await bcrypt.hash(data.newPassword, 10)
    }

    // Role-based restrictions
    const updateData: any = {}

    if (session.user.role === 'STUDENT') {
      // Students can only update DOB, fatherName, password, image
      if (data.dateOfBirth) updateData.dateOfBirth = new Date(data.dateOfBirth)
      if (data.fatherName) updateData.fatherName = data.fatherName
      if (data.image) updateData.image = data.image
      if (data.newPassword) updateData.password = data.newPassword
    } else if (session.user.role === 'TEACHER') {
      // Teachers can update name, image, bio, password
      if (data.name) updateData.name = data.name
      if (data.image) updateData.image = data.image
      if (data.bio) updateData.bio = data.bio
      if (data.newPassword) updateData.password = data.newPassword
    } else {
      // Admin can update everything
      if (data.name) updateData.name = data.name
      if (data.image) updateData.image = data.image
      if (data.newPassword) updateData.password = data.newPassword
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        image: updatedUser.image,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Profile update error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        dateOfBirth: true,
        fatherName: true,
        bio: true,
        role: true,
        verified: true,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}
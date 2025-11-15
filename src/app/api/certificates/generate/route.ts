import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateCertificate } from '@/lib/certificate'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId } = await req.json()

    const pdfUrl = await generateCertificate(session.user.id, courseId)

    return NextResponse.json({ success: true, pdfUrl })
  } catch (error: any) {
    console.error('Certificate generation error:', error)
    return NextResponse.json({ 
      error: 'Failed to generate certificate',
      details: error.message 
    }, { status: 500 })
  }
}
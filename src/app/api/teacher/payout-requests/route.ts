import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount, notes, bankDetails } = await req.json()

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    // Calculate available balance
    const earnings = await prisma.earning.findMany({
      where: { teacherId: session.user.id },
    })

    const completedPayouts = await prisma.payoutRequest.findMany({
      where: { 
        teacherId: session.user.id,
        status: 'COMPLETED'
      },
    })

    const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0)
    const totalPaidOut = completedPayouts.reduce((sum, p) => sum + p.amount, 0)
    const availableBalance = totalEarnings - totalPaidOut

    // Check if amount exceeds available balance
    if (amount > availableBalance) {
      return NextResponse.json({ 
        error: `Insufficient balance. Available: $${availableBalance.toFixed(2)}` 
      }, { status: 400 })
    }

    // Check for pending requests
    const pendingRequest = await prisma.payoutRequest.findFirst({
      where: {
        teacherId: session.user.id,
        status: 'PENDING'
      }
    })

    if (pendingRequest) {
      return NextResponse.json({ 
        error: 'You already have a pending payout request. Please wait for admin approval.' 
      }, { status: 400 })
    }

    // Create payout request
    const payoutRequest = await prisma.payoutRequest.create({
      data: {
        teacherId: session.user.id,
        amount,
        notes: notes || '',
        bankDetails: bankDetails || '',
        status: 'PENDING',
      },
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Payout request submitted successfully',
      payoutRequest 
    })

  } catch (error: any) {
    console.error('Payout request error:', error)
    return NextResponse.json({ 
      error: 'Failed to create payout request',
      details: error.message 
    }, { status: 500 })
  }
}

// GET endpoint to fetch payout requests
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payoutRequests = await prisma.payoutRequest.findMany({
      where: { teacherId: session.user.id },
      orderBy: { requestedAt: 'desc' },
    })

    return NextResponse.json(payoutRequests)

  } catch (error: any) {
    console.error('Fetch payout requests error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch payout requests' 
    }, { status: 500 })
  }
}
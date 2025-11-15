import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { requestId } = await params
    const { action, adminNotes } = await req.json()

    // Validate action
    if (!['APPROVE', 'REJECT', 'COMPLETE'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    // Find the payout request
    const payoutRequest = await prisma.payoutRequest.findUnique({
      where: { id: requestId },
      include: {
        teacher: { select: { name: true, email: true } },
      },
    })

    if (!payoutRequest) {
      return NextResponse.json({ error: 'Payout request not found' }, { status: 404 })
    }

    let updatedRequest

    switch (action) {
      case 'APPROVE':
        // Check if already approved or completed
        if (payoutRequest.status === 'APPROVED' || payoutRequest.status === 'COMPLETED') {
          return NextResponse.json({ error: 'Request already approved' }, { status: 400 })
        }

        updatedRequest = await prisma.payoutRequest.update({
          where: { id: requestId },
          data: {
            status: 'APPROVED',
            approvedAt: new Date(),
            adminNotes: adminNotes || 'Approved by admin',
          },
        })
        break

      case 'REJECT':
        // Check if already completed
        if (payoutRequest.status === 'COMPLETED') {
          return NextResponse.json({ error: 'Cannot reject completed request' }, { status: 400 })
        }

        updatedRequest = await prisma.payoutRequest.update({
          where: { id: requestId },
          data: {
            status: 'REJECTED',
            rejectedAt: new Date(),
            adminNotes: adminNotes || 'Rejected by admin',
          },
        })
        break

      case 'COMPLETE':
        // Check if approved first
        if (payoutRequest.status !== 'APPROVED') {
          return NextResponse.json({ 
            error: 'Request must be approved before marking as completed' 
          }, { status: 400 })
        }

        // Verify teacher has sufficient balance
        const earnings = await prisma.earning.findMany({
          where: { teacherId: payoutRequest.teacherId },
        })

        const completedPayouts = await prisma.payoutRequest.findMany({
          where: { 
            teacherId: payoutRequest.teacherId,
            status: 'COMPLETED'
          },
        })

        const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0)
        const totalPaidOut = completedPayouts.reduce((sum, p) => sum + p.amount, 0)
        const availableBalance = totalEarnings - totalPaidOut

        if (payoutRequest.amount > availableBalance) {
          return NextResponse.json({ 
            error: `Insufficient balance. Teacher has $${availableBalance.toFixed(2)} available` 
          }, { status: 400 })
        }

        updatedRequest = await prisma.payoutRequest.update({
          where: { id: requestId },
          data: {
            status: 'COMPLETED',
            processedAt: new Date(),
            adminNotes: adminNotes || 'Payment processed',
          },
        })
        break
    }

    return NextResponse.json({ 
      success: true, 
      message: `Payout request ${action.toLowerCase()}d successfully`,
      payoutRequest: updatedRequest 
    })

  } catch (error: any) {
    console.error('Payout action error:', error)
    return NextResponse.json({ 
      error: 'Failed to process payout action',
      details: error.message 
    }, { status: 500 })
  }
}
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import { serializeBigInts } from '@/lib/utils'

interface RouteParams {
    params: { id: string }
}

export async function GET(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        if (!DonationValidators.validateBigIntId(params.id)) {
        return errorResponse('Invalid donation ID format', 400)
        }

        const money = await prisma.dONATION_MONEY.findUnique({
        where: { donation_id: BigInt(params.id) },
        include: {
            donation: {
            select: {
                donation_name: true,
                donation_code: true,
                donation_status: true
            }
            }
        }
        })

        if (!money) {
        return errorResponse('Donation money record not found', 404)
        }

        const safeMoney = serializeBigInts(money);
        return successResponse(safeMoney)
    } catch (error) {
        console.error('Error fetching donation money:', error)
        return errorResponse('Failed to fetch donation money', 500)
    }
}

export async function PUT(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        if (!DonationValidators.validateBigIntId(params.id)) {
        return errorResponse('Invalid donation ID format', 400)
        }

        const body = await request.json()
        const { amount, payment_method, transaction_reference, payment_status } = body

        // Validation
        if (amount !== undefined && !DonationValidators.validateAmount(amount)) {
        return errorResponse('Invalid amount', 400)
        }

        if (payment_status && !DonationValidators.validatePaymentStatus(payment_status)) {
        return errorResponse('Invalid payment status', 400)
        }

        const money = await prisma.dONATION_MONEY.findUnique({
        where: { donation_id: BigInt(params.id) }
        })

        if (!money) {
        return errorResponse('Donation money record not found', 404)
        }

        const updateData: any = {}
        if (amount !== undefined) updateData.amount = parseFloat(amount.toString())
        if (payment_method !== undefined) updateData.payment_method = payment_method
        if (transaction_reference !== undefined) updateData.transaction_reference = transaction_reference
        if (payment_status) updateData.payment_status = payment_status

        const updatedMoney = await prisma.dONATION_MONEY.update({
        where: { donation_id: BigInt(params.id) },
        data: updateData,
        include: {
            donation: {
            select: {
                donation_name: true,
                donation_code: true
            }
            }
        }
        })

        const safeUpdatedMoney = serializeBigInts(updatedMoney);
        return successResponse(safeUpdatedMoney, 'Donation money updated successfully')
    } catch (error) {
        console.error('Error updating donation money:', error)
        return errorResponse('Failed to update donation money', 500)
    }
}
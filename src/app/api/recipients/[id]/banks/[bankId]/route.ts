import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; bankId: string } }
) {
    try {
        const body = await request.json()
        const { bank_account_number, account_holder_name, ref_bank_id, is_primary } = body

        const bank = await prisma.rECIPIENT_BANK.findUnique({
        where: { recipient_bank_id: BigInt(params.bankId) }
        })

        if (!bank) {
        return errorResponse('Bank not found', 404)
        }

        if (is_primary) {
        await prisma.rECIPIENT_BANK.updateMany({
            where: { 
            recipient_id: BigInt(params.id),
            recipient_bank_id: { not: BigInt(params.bankId) }
            },
            data: { is_primary: false }
        })
        }

        const updatedBank = await prisma.rECIPIENT_BANK.update({
        where: { recipient_bank_id: BigInt(params.bankId) },
        data: {
            ...(bank_account_number && { bank_account_number }),
            ...(account_holder_name && { account_holder_name }),
            ...(ref_bank_id && { ref_bank_id: BigInt(ref_bank_id) }),
            ...(is_primary !== undefined && { is_primary })
        }
        })

        const safeUpdatedBank = serializeBigInts(updatedBank);
        return successResponse(safeUpdatedBank, 'Recipient bank updated successfully')
    } catch (error) {
        return errorResponse('Failed to update recipient bank')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { bankId: string } }
) {
    try {
        const bank = await prisma.rECIPIENT_BANK.findUnique({
        where: { recipient_bank_id: BigInt(params.bankId) }
        })

        if (!bank) {
        return errorResponse('Bank not found', 404)
        }

        await prisma.rECIPIENT_BANK.delete({
        where: { recipient_bank_id: BigInt(params.bankId) }
        })

        return successResponse(null, 'Recipient bank deleted successfully')
    } catch (error) {
        return errorResponse('Failed to delete recipient bank')
    }
}
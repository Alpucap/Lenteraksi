import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const banks = await prisma.rECIPIENT_BANK.findMany({
        where: { recipient_id: BigInt(params.id) },
        orderBy: { is_primary: 'desc' }
        })

        const safeBanks = serializeBigInts(banks);
        return successResponse(safeBanks)
    } catch (error) {
        return errorResponse('Failed to fetch recipient banks')
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { bank_account_number, account_holder_name, ref_bank_id, is_primary } = body

        if (!bank_account_number || !account_holder_name || !ref_bank_id) {
        return errorResponse('Missing required fields', 400)
        }

        if (is_primary) {
        await prisma.rECIPIENT_BANK.updateMany({
            where: { recipient_id: BigInt(params.id) },
            data: { is_primary: false }
        })
        }

        const bank = await prisma.rECIPIENT_BANK.create({
        data: {
            recipient_id: BigInt(params.id),
            bank_account_number,
            account_holder_name,
            ref_bank_id: BigInt(ref_bank_id),
            is_primary: is_primary || false
        }
        })

        const safeBank = serializeBigInts(bank);
        return successResponse(safeBank, 'Recipient bank created successfully')
    } catch (error) {
        return errorResponse('Failed to create recipient bank')
    }
}

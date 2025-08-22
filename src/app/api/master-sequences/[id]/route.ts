import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const sequence = await prisma.mASTER_SEQUENCE.findUnique({
        where: { master_sequence_id: BigInt(params.id) }
        })

        if (!sequence) {
        return errorResponse('Master sequence not found', 404)
        }

        const safeSequence = serializeBigInts(sequence);
        return successResponse(safeSequence)
    } catch (error) {
        return errorResponse('Failed to fetch master sequence')
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { sequence_prefix, last_number } = body

        const sequence = await prisma.mASTER_SEQUENCE.findUnique({
        where: { master_sequence_id: BigInt(params.id) }
        })

        if (!sequence) {
        return errorResponse('Master sequence not found', 404)
        }

        if (sequence_prefix && sequence_prefix !== sequence.sequence_prefix) {
        const prefixExists = await prisma.mASTER_SEQUENCE.findFirst({
            where: { 
            sequence_prefix,
            master_sequence_id: { not: BigInt(params.id) }
            }
        })
        if (prefixExists) {
            return errorResponse('Sequence prefix already exists', 400)
        }
        }

        const updatedSequence = await prisma.mASTER_SEQUENCE.update({
        where: { master_sequence_id: BigInt(params.id) },
        data: {
            ...(sequence_prefix && { sequence_prefix }),
            ...(last_number !== undefined && { last_number: parseInt(last_number) })
        }
        })

        const safeUpdatedSequence = serializeBigInts(updatedSequence);
        return successResponse(safeUpdatedSequence, 'Master sequence updated successfully')
    } catch (error) {
        return errorResponse('Failed to update master sequence')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const sequence = await prisma.mASTER_SEQUENCE.findUnique({
        where: { master_sequence_id: BigInt(params.id) }
        })

        if (!sequence) {
        return errorResponse('Master sequence not found', 404)
        }

        await prisma.mASTER_SEQUENCE.delete({
        where: { master_sequence_id: BigInt(params.id) }
        })

        return successResponse(null, 'Master sequence deleted successfully')
    } catch (error) {
        return errorResponse('Failed to delete master sequence')
    }
}
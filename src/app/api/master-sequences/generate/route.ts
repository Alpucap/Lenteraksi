import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search')

        const skip = (page - 1) * limit

        const where = {
        ...(search && {
            sequence_prefix: { contains: search, mode: 'insensitive' as const }
        })
        }

        const [sequences, total] = await Promise.all([
        prisma.mASTER_SEQUENCE.findMany({
            where,
            skip,
            take: limit,
            orderBy: { sequence_prefix: 'asc' }
        }),
        prisma.mASTER_SEQUENCE.count({ where })
        ])

        const safeData = serializeBigInts({
            sequences,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        return errorResponse('Failed to fetch master sequences')
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { sequence_prefix } = body

        if (!sequence_prefix) {
        return errorResponse('Sequence prefix is required', 400)
        }

        // This logic isn't safe from race conditions.
        // For high concurrency, this should be wrapped in a transaction.
        const sequence = await prisma.$transaction(async (tx) => {
            let seq = await tx.mASTER_SEQUENCE.findFirst({
                where: { sequence_prefix }
            });

            if (!seq) {
                seq = await tx.mASTER_SEQUENCE.create({
                    data: {
                        sequence_prefix,
                        last_number: 0
                    }
                });
            }

            const updatedSeq = await tx.mASTER_SEQUENCE.update({
                where: { master_sequence_id: seq.master_sequence_id },
                data: { last_number: { increment: 1 } }
            });
            
            return updatedSeq;
        });

        const generatedCode = `${sequence_prefix}${String(sequence.last_number).padStart(6, '0')}`

        // The final response object does not contain BigInts, so no serialization is needed here.
        return successResponse({
        code: generatedCode,
        prefix: sequence_prefix,
        number: sequence.last_number
        }, 'Code generated successfully')
    } catch (error) {
        return errorResponse('Failed to generate code')
    }
}

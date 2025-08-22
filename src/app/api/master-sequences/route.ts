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
        const { sequence_prefix, last_number } = body

        if (!sequence_prefix || last_number === undefined) {
        return errorResponse('Missing required fields', 400)
        }

        const existingSequence = await prisma.mASTER_SEQUENCE.findFirst({
        where: { sequence_prefix }
        })

        if (existingSequence) {
        return errorResponse('Sequence prefix already exists', 400)
        }

        const sequence = await prisma.mASTER_SEQUENCE.create({
        data: {
            sequence_prefix,
            last_number: parseInt(last_number)
        }
        })

        const safeSequence = serializeBigInts(sequence);
        return successResponse(safeSequence, 'Master sequence created successfully')
    } catch (error) {
        return errorResponse('Failed to create master sequence')
    }
}
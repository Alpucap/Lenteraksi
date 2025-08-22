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

        const { searchParams } = new URL(request.url)
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')))

        const skip = (page - 1) * limit

        const [logs, total] = await Promise.all([
        prisma.dONATION_LOG.findMany({
            where: { donation_id: BigInt(params.id) },
            skip,
            take: limit,
            include: {
            changed_by_user: {
                select: {
                user_name: true,
                user_email: true,
                role: true
                }
            },
            donation: {
                select: {
                donation_name: true,
                donation_code: true
                }
            }
            },
            orderBy: { changed_at: 'desc' }
        }),
        prisma.dONATION_LOG.count({
            where: { donation_id: BigInt(params.id) }
        })
        ])

        const safeData = serializeBigInts({
            logs,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        console.error('Error fetching donation logs:', error)
        return errorResponse('Failed to fetch donation logs', 500)
    }
}

export async function POST(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        if (!DonationValidators.validateBigIntId(params.id)) {
        return errorResponse('Invalid donation ID format', 400)
        }

        const body = await request.json()
        const { old_status, new_status, changed_by_user_id, notes } = body

        if (!new_status || !changed_by_user_id) {
        return errorResponse('Missing required fields: new_status, changed_by_user_id', 400)
        }

        if (!DonationValidators.validateDonationStatus(new_status)) {
        return errorResponse('Invalid new_status', 400)
        }

        if (!DonationValidators.validateBigIntId(changed_by_user_id)) {
        return errorResponse('Invalid changed_by_user_id format', 400)
        }

        const donation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(params.id) }
        })

        if (!donation) {
        return errorResponse('Donation not found', 404)
        }

        const result = await prisma.$transaction(async (tx) => {
        const log = await tx.dONATION_LOG.create({
            data: {
            donation_id: BigInt(params.id),
            old_status,
            new_status,
            changed_by_user_id: BigInt(changed_by_user_id),
            notes
            },
            include: {
            changed_by_user: {
                select: {
                user_name: true,
                user_email: true
                }
            }
            }
        })

        if (new_status !== donation.donation_status) {
            await tx.dONATION.update({
            where: { donation_id: BigInt(params.id) },
            data: { donation_status: new_status as any }
            })
        }

        return log
        })

        const safeResult = serializeBigInts(result);
        return successResponse(safeResult, 'Donation log created successfully')
    } catch (error) {
        console.error('Error creating donation log:', error)
        return errorResponse('Failed to create donation log', 500)
    }
}
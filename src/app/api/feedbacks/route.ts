import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { FeedbackCreateRequest } from '@/types/donation'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10')))
        const donation_id = searchParams.get('donation_id')
        const user_id = searchParams.get('user_id')
        const rating = searchParams.get('rating')

        const skip = (page - 1) * limit

        const where: any = {}

        if (donation_id && DonationValidators.validateBigIntId(donation_id)) {
        where.donation_id = BigInt(donation_id)
        }

        if (user_id && DonationValidators.validateBigIntId(user_id)) {
        where.user_id = BigInt(user_id)
        }

        if (rating && DonationValidators.validateRating(rating)) {
        where.rating = rating
        }

        const [feedbacks, total] = await Promise.all([
        prisma.fEEDBACK.findMany({
            where,
            skip,
            take: limit,
            include: {
            donation: {
                select: {
                donation_name: true,
                donation_code: true,
                donor: {
                    select: {
                    donor_name: true,
                    is_anonymous: true
                    }
                },
                recipient: {
                    select: {
                    recipient_name: true
                    }
                }
                }
            },
            user: {
                select: {
                user_name: true,
                user_email: true,
                role: true
                }
            }
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.fEEDBACK.count({ where })
        ])

        const safeData = serializeBigInts({
            feedbacks,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        console.error('Error fetching feedbacks:', error)
        return errorResponse('Failed to fetch feedbacks', 500)
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: FeedbackCreateRequest = await request.json()
        const { donation_id, user_id, rating, comment } = body

        if (!donation_id || !user_id || !rating) {
        return errorResponse('Missing required fields: donation_id, user_id, rating', 400)
        }

        if (!DonationValidators.validateBigIntId(donation_id)) {
        return errorResponse('Invalid donation_id format', 400)
        }

        if (!DonationValidators.validateBigIntId(user_id)) {
        return errorResponse('Invalid user_id format', 400)
        }

        if (!DonationValidators.validateRating(rating)) {
        return errorResponse('Invalid rating', 400)
        }

        const donation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(donation_id) }
        })

        if (!donation) {
        return errorResponse('Donation not found', 404)
        }

        const user = await prisma.uSER.findUnique({
        where: { user_id: BigInt(user_id) }
        })

        if (!user) {
        return errorResponse('User not found', 404)
        }

        const existingFeedback = await prisma.fEEDBACK.findFirst({
        where: {
            donation_id: BigInt(donation_id),
            user_id: BigInt(user_id)
        }
        })

        if (existingFeedback) {
        return errorResponse('Feedback already exists for this donation', 409)
        }

        const feedback = await prisma.fEEDBACK.create({
        data: {
            donation_id: BigInt(donation_id),
            user_id: BigInt(user_id),
            rating,
            ...(comment && { comment })
        },
        include: {
            donation: {
            select: {
                donation_name: true,
                donation_code: true
            }
            },
            user: {
            select: {
                user_name: true,
                user_email: true
            }
            }
        }
        })

        const safeFeedback = serializeBigInts(feedback);
        return successResponse(safeFeedback, 'Feedback created successfully')
    } catch (error) {
        console.error('Error creating feedback:', error)
        return errorResponse('Failed to create feedback', 500)
    }
}
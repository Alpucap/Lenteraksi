import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')

        const skip = (page - 1) * limit

        const [blacklists, total] = await Promise.all([
        prisma.bLACKLIST.findMany({
            skip,
            take: limit,
            include: {
            user: {
                select: {
                user_name: true,
                user_email: true
                }
            },
            admin: {
                select: {
                user_name: true
                }
            }
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.bLACKLIST.count()
        ])

        const safeData = serializeBigInts({
            blacklists,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        return errorResponse('Failed to fetch blacklists')
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { user_id, reason, blacklisted_by, expired_at } = body

        if (!user_id || !reason || !blacklisted_by) {
        return errorResponse('Missing required fields', 400)
        }

        const blacklist = await prisma.bLACKLIST.create({
        data: {
            user_id: BigInt(user_id),
            reason,
            blacklisted_by: BigInt(blacklisted_by),
            ...(expired_at && { expired_at: new Date(expired_at) })
        },
        include: {
            user: {
            select: {
                user_name: true,
                user_email: true
            }
            },
            admin: {
            select: {
                user_name: true
            }
            }
        }
        })

        const safeBlacklist = serializeBigInts(blacklist);
        return successResponse(safeBlacklist, 'User blacklisted successfully')
    } catch (error) {
        return errorResponse('Failed to create blacklist')
    }
}

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const blacklist = await prisma.bLACKLIST.findUnique({
        where: { blacklist_id: BigInt(params.id) },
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

        if (!blacklist) {
        return errorResponse('Blacklist not found', 404)
        }

        const safeBlacklist = serializeBigInts(blacklist);
        return successResponse(safeBlacklist)
    } catch (error) {
        return errorResponse('Failed to fetch blacklist')
    }
    }

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { reason, expired_at } = body

        const blacklist = await prisma.bLACKLIST.findUnique({
        where: { blacklist_id: BigInt(params.id) }
        })

        if (!blacklist) {
        return errorResponse('Blacklist not found', 404)
        }

        const updatedBlacklist = await prisma.bLACKLIST.update({
        where: { blacklist_id: BigInt(params.id) },
        data: {
            ...(reason && { reason }),
            ...(expired_at !== undefined && { expired_at: expired_at ? new Date(expired_at) : null })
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

        const safeUpdatedBlacklist = serializeBigInts(updatedBlacklist);
        return successResponse(safeUpdatedBlacklist, 'Blacklist updated successfully')
    } catch (error) {
        return errorResponse('Failed to update blacklist')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const blacklist = await prisma.bLACKLIST.findUnique({
        where: { blacklist_id: BigInt(params.id) }
        })

        if (!blacklist) {
        return errorResponse('Blacklist not found', 404)
        }

        await prisma.bLACKLIST.delete({
        where: { blacklist_id: BigInt(params.id) }
        })

        return successResponse(null, 'Blacklist removed successfully')
    } catch (error) {
        return errorResponse('Failed to delete blacklist')
    }
}

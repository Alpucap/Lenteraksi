import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const recipient = await prisma.rECIPIENT.findUnique({
        where: { recipient_id: BigInt(params.id) },
        include: {
            user: {
            select: {
                user_name: true,
                user_email: true
            }
            },
            banks: true,
            donations: {
            include: {
                donor: {
                select: {
                    donor_name: true
                }
                }
            }
            }
        }
        })

        if (!recipient) {
        return errorResponse('Recipient not found', 404)
        }

        const safeRecipient = serializeBigInts(recipient);
        return successResponse(safeRecipient)
    } catch (error) {
        return errorResponse('Failed to fetch recipient')
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { 
        recipient_name,
        recipient_address,
        recipient_phone_number,
        recipient_email,
        recipient_type,
        is_active,
        verified_at,
        photo_url,
        notes 
        } = body

        const recipient = await prisma.rECIPIENT.findUnique({
        where: { recipient_id: BigInt(params.id) }
        })

        if (!recipient) {
        return errorResponse('Recipient not found', 404)
        }

        const updatedRecipient = await prisma.rECIPIENT.update({
        where: { recipient_id: BigInt(params.id) },
        data: {
            ...(recipient_name && { recipient_name }),
            ...(recipient_address && { recipient_address }),
            ...(recipient_phone_number !== undefined && { recipient_phone_number }),
            ...(recipient_email !== undefined && { recipient_email }),
            ...(recipient_type && { recipient_type }),
            ...(is_active !== undefined && { is_active }),
            ...(verified_at !== undefined && { verified_at: verified_at ? new Date(verified_at) : null }),
            ...(photo_url !== undefined && { photo_url }),
            ...(notes !== undefined && { notes })
        },
        include: {
            user: {
            select: {
                user_name: true,
                user_email: true
            }
            },
            banks: true
        }
        })

        const safeUpdatedRecipient = serializeBigInts(updatedRecipient);
        return successResponse(safeUpdatedRecipient, 'Recipient updated successfully')
    } catch (error) {
        return errorResponse('Failed to update recipient')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const recipient = await prisma.rECIPIENT.findUnique({
        where: { recipient_id: BigInt(params.id) }
        })

        if (!recipient) {
        return errorResponse('Recipient not found', 404)
        }

        await prisma.rECIPIENT.delete({
        where: { recipient_id: BigInt(params.id) }
        })

        return successResponse(null, 'Recipient deleted successfully')
    } catch (error) {
        return errorResponse('Failed to delete recipient')
    }
}

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const donor = await prisma.dONOR.findUnique({
        where: { donor_id: BigInt(params.id) },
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
                recipient: {
                select: {
                    recipient_name: true
                }
                }
            }
            }
        }
        })

        if (!donor) {
        return errorResponse('Donor not found', 404)
        }

        const safeDonor = serializeBigInts(donor);
        return successResponse(safeDonor)
    } catch (error) {
        return errorResponse('Failed to fetch donor')
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { donor_name, donor_email, donor_phone, donor_type, is_anonymous, notes } = body

        const donor = await prisma.dONOR.findUnique({
        where: { donor_id: BigInt(params.id) }
        })

        if (!donor) {
        return errorResponse('Donor not found', 404)
        }

        const updatedDonor = await prisma.dONOR.update({
        where: { donor_id: BigInt(params.id) },
        data: {
            ...(donor_name && { donor_name }),
            ...(donor_email !== undefined && { donor_email }),
            ...(donor_phone !== undefined && { donor_phone }),
            ...(donor_type && { donor_type }),
            ...(is_anonymous !== undefined && { is_anonymous }),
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
        
        const safeUpdatedDonor = serializeBigInts(updatedDonor);
        return successResponse(safeUpdatedDonor, 'Donor updated successfully')
    } catch (error) {
        return errorResponse('Failed to update donor')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const donor = await prisma.dONOR.findUnique({
        where: { donor_id: BigInt(params.id) }
        })

        if (!donor) {
        return errorResponse('Donor not found', 404)
        }

        await prisma.dONOR.delete({
        where: { donor_id: BigInt(params.id) }
        })

        return successResponse(null, 'Donor deleted successfully')
    } catch (error) {
        return errorResponse('Failed to delete donor')
    }
}
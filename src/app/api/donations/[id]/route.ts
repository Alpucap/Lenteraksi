import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { DonationUpdateRequest } from '@/types/donation'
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

        const donation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(params.id) },
        include: {
            donor: {
            select: {
                donor_name: true,
                donor_email: true,
                donor_phone: true,
                is_anonymous: true
            }
            },
            recipient: {
            select: {
                recipient_name: true,
                recipient_email: true,
                recipient_phone_number: true,
                recipient_address: true,
                recipient_type: true
            }
            },
            money: true,
            logs: {
            orderBy: { changed_at: 'desc' },
            include: {
                changed_by_user: {
                select: {
                    user_name: true,
                    user_email: true
                }
                }
            }
            },
            feedbacks: {
            include: {
                user: {
                select: {
                    user_name: true
                }
                }
            },
            orderBy: { created_at: 'desc' }
            }
        }
        })

        if (!donation) {
        return errorResponse('Donation not found', 404)
        }

        const safeDonation = serializeBigInts(donation);
        return successResponse(safeDonation)
    } catch (error) {
        console.error('Error fetching donation:', error)
        return errorResponse('Failed to fetch donation', 500)
    }
}

export async function PUT(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        if (!DonationValidators.validateBigIntId(params.id)) {
        return errorResponse('Invalid donation ID format', 400)
        }

        const body: DonationUpdateRequest = await request.json()
        const { 
        recipient_id,
        donation_name,
        donation_description,
        donation_status,
        notes,
        changed_by_user_id
        } = body

        // Validation
        if (donation_status && !DonationValidators.validateDonationStatus(donation_status)) {
        return errorResponse('Invalid donation status', 400)
        }

        if (recipient_id && !DonationValidators.validateBigIntId(recipient_id)) {
        return errorResponse('Invalid recipient_id format', 400)
        }

        if (changed_by_user_id && !DonationValidators.validateBigIntId(changed_by_user_id)) {
        return errorResponse('Invalid changed_by_user_id format', 400)
        }

        const donation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(params.id) }
        })

        if (!donation) {
        return errorResponse('Donation not found', 404)
        }

        // Verify recipient exists if provided
        if (recipient_id) {
        const recipient = await prisma.rECIPIENT.findUnique({
            where: { recipient_id: BigInt(recipient_id) }
        })

        if (!recipient) {
            return errorResponse('Recipient not found', 404)
        }
        }

        // Update donation with transaction
        const updatedDonation = await prisma.$transaction(async (tx) => {
        const updateData: any = {}

        if (recipient_id !== undefined) {
            updateData.recipient_id = recipient_id ? BigInt(recipient_id) : null
        }
        if (donation_name) updateData.donation_name = donation_name
        if (donation_description !== undefined) updateData.donation_description = donation_description
        if (donation_status) updateData.donation_status = donation_status
        if (notes !== undefined) updateData.notes = notes

        const updated = await tx.dONATION.update({
            where: { donation_id: BigInt(params.id) },
            data: updateData
        })

        // Create log entry if status changed
        if (donation_status && donation_status !== donation.donation_status && changed_by_user_id) {
            await tx.dONATION_LOG.create({
            data: {
                donation_id: BigInt(params.id),
                old_status: donation.donation_status,
                new_status: donation_status,
                changed_by_user_id: BigInt(changed_by_user_id),
                notes: `Status changed from ${donation.donation_status} to ${donation_status}`
            }
            })
        }

        return updated
        })

        // Fetch complete updated data
        const completeDonation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(params.id) },
        include: {
            donor: {
            select: {
                donor_name: true,
                donor_email: true
            }
            },
            recipient: {
            select: {
                recipient_name: true,
                recipient_email: true
            }
            },
            money: true
        }
        })

        const safeCompleteDonation = serializeBigInts(completeDonation);
        return successResponse(safeCompleteDonation, 'Donation updated successfully')
    } catch (error) {
        console.error('Error updating donation:', error)
        return errorResponse('Failed to update donation', 500)
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        if (!DonationValidators.validateBigIntId(params.id)) {
        return errorResponse('Invalid donation ID format', 400)
        }

        const donation = await prisma.dONATION.findUnique({
        where: { donation_id: BigInt(params.id) }
        })

        if (!donation) {
        return errorResponse('Donation not found', 404)
        }

        // Delete donation (cascade will handle related records if schema is set up)
        await prisma.dONATION.delete({
        where: { donation_id: BigInt(params.id) }
        })

        return successResponse(null, 'Donation deleted successfully')
    } catch (error) {
        console.error('Error deleting donation:', error)
        return errorResponse('Failed to delete donation', 500)
    }
}

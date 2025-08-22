import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { BatchOperationRequest } from '@/types/donation'

export async function PUT(request: NextRequest) {
    try {
        const body: BatchOperationRequest = await request.json()
        const { donation_ids, action, data, changed_by_user_id } = body

        // Validation
        if (!donation_ids || !Array.isArray(donation_ids) || !action) {
        return errorResponse('Missing required fields: donation_ids (array), action', 400)
        }

        if (donation_ids.length === 0) {
        return errorResponse('Donation IDs array cannot be empty', 400)
        }

        if (donation_ids.length > 100) {
        return errorResponse('Cannot process more than 100 donations at once', 400)
        }

        // Validate all donation IDs
        for (const id of donation_ids) {
        if (!DonationValidators.validateBigIntId(id)) {
            return errorResponse(`Invalid donation ID format: ${id}`, 400)
        }
        }

        const donationIdsAsBigInt = donation_ids.map((id: string) => BigInt(id))

        let result
        switch (action) {
        case 'update_status':
            if (!data?.status || !changed_by_user_id) {
            return errorResponse('Status and changed_by_user_id are required for update_status action', 400)
            }

            if (!DonationValidators.validateDonationStatus(data.status)) {
            return errorResponse('Invalid donation status', 400)
            }

            if (!DonationValidators.validateBigIntId(changed_by_user_id)) {
            return errorResponse('Invalid changed_by_user_id format', 400)
            }

            result = await prisma.$transaction(async (tx) => {
            // Get current donations for logging
            const currentDonations = await tx.dONATION.findMany({
                where: { donation_id: { in: donationIdsAsBigInt } }
            })

            // Update donations
            const updated = await tx.dONATION.updateMany({
                where: { donation_id: { in: donationIdsAsBigInt } },
                data: { donation_status: data.status }
            })

            // Create log entries
            for (const donation of currentDonations) {
                await tx.dONATION_LOG.create({
                data: {
                    donation_id: donation.donation_id,
                    old_status: donation.donation_status,
                    new_status: data.status,
                    changed_by_user_id: BigInt(changed_by_user_id),
                    notes: `Batch status update to ${data.status}`
                }
                })
            }

            return updated
            })
            break

        case 'assign_recipient':
            if (!data?.recipient_id) {
            return errorResponse('Recipient ID is required for assign_recipient action', 400)
            }

            if (!DonationValidators.validateBigIntId(data.recipient_id)) {
            return errorResponse('Invalid recipient_id format', 400)
            }

            // Verify recipient exists
            const recipient = await prisma.rECIPIENT.findUnique({
            where: { recipient_id: BigInt(data.recipient_id) }
            })

            if (!recipient) {
            return errorResponse('Recipient not found', 404)
            }

            result = await prisma.dONATION.updateMany({
            where: { donation_id: { in: donationIdsAsBigInt } },
            data: { recipient_id: BigInt(data.recipient_id) }
            })
            break

        case 'delete':
            // To ensure cascading deletes on related data (logs, money, etc.),
            // it's often safer to delete one by one in a transaction 
            // if ON DELETE CASCADE is not set at the DB level.
            // However, deleteMany is much faster if relations are handled.
            result = await prisma.dONATION.deleteMany({
            where: { donation_id: { in: donationIdsAsBigInt } }
            })
            break

        default:
            return errorResponse('Invalid action. Allowed actions: update_status, assign_recipient, delete', 400)
        }

        return successResponse(result, `Batch ${action} completed successfully`)
    } catch (error) {
        console.error('Error in batch operation:', error)
        return errorResponse('Failed to perform batch operation', 500)
    }
}
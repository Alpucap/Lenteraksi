import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { DonationCreateRequest } from '@/types/donation'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10')))
        const search = searchParams.get('search')
        const status = searchParams.get('status')
        const type = searchParams.get('type')
        const donor_id = searchParams.get('donor_id')
        const recipient_id = searchParams.get('recipient_id')

        const skip = (page - 1) * limit

        const where: any = {}

        if (search) {
        where.OR = [
            { donation_name: { contains: search, mode: 'insensitive' } },
            { donation_code: { contains: search, mode: 'insensitive' } },
            { donation_description: { contains: search, mode: 'insensitive' } }
        ]
        }

        if (status && DonationValidators.validateDonationStatus(status)) {
        where.donation_status = status
        }

        if (type) {
        where.donation_type = type
        }

        if (donor_id && DonationValidators.validateBigIntId(donor_id)) {
        where.donor_id = BigInt(donor_id)
        }

        if (recipient_id && DonationValidators.validateBigIntId(recipient_id)) {
        where.recipient_id = BigInt(recipient_id)
        }

        const [donations, total] = await Promise.all([
        prisma.dONATION.findMany({
            where,
            skip,
            take: limit,
            include: {
            donor: {
                select: {
                donor_name: true,
                donor_email: true,
                is_anonymous: true
                }
            },
            recipient: {
                select: {
                recipient_name: true,
                recipient_email: true,
                recipient_type: true
                }
            },
            money: true,
            logs: {
                take: 5,
                orderBy: { changed_at: 'desc' },
                include: {
                changed_by_user: {
                    select: {
                    user_name: true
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
                }
            }
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.dONATION.count({ where })
        ])

        const safeData = serializeBigInts({
            donations,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        console.error('Error fetching donations:', error)
        return errorResponse('Failed to fetch donations', 500)
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: DonationCreateRequest = await request.json()
        const { 
        donor_id,
        recipient_id,
        donation_type,
        donation_name,
        donation_description,
        notes,
        amount,
        payment_method
        } = body

        if (!donor_id || !donation_type || !donation_name) {
        return errorResponse('Missing required fields: donor_id, donation_type, donation_name', 400)
        }

        if (!DonationValidators.validateBigIntId(donor_id)) {
        return errorResponse('Invalid donor_id format', 400)
        }

        if (recipient_id && !DonationValidators.validateBigIntId(recipient_id)) {
        return errorResponse('Invalid recipient_id format', 400)
        }

        if (donation_type === 'money' && amount && !DonationValidators.validateAmount(amount)) {
        return errorResponse('Invalid amount for money donation', 400)
        }

        const donor = await prisma.dONOR.findUnique({
        where: { donor_id: BigInt(donor_id) }
        })

        if (!donor) {
        return errorResponse('Donor not found', 404)
        }

        if (recipient_id) {
        const recipient = await prisma.rECIPIENT.findUnique({
            where: { recipient_id: BigInt(recipient_id) }
        })

        if (!recipient) {
            return errorResponse('Recipient not found', 404)
        }
        }

        const donation = await prisma.$transaction(async (tx) => {
            const sequence_prefix = 'DON';
            let seq = await tx.mASTER_SEQUENCE.findFirst({
                where: { sequence_prefix }
            });

            if (!seq) {
                seq = await tx.mASTER_SEQUENCE.create({
                    data: { sequence_prefix, last_number: 0 }
                });
            }

            const updatedSeq = await tx.mASTER_SEQUENCE.update({
                where: { master_sequence_id: seq.master_sequence_id },
                data: { last_number: { increment: 1 } }
            });
            
            const generatedCode = `${sequence_prefix}${String(updatedSeq.last_number).padStart(6, '0')}`;
            
            const newDonation = await tx.dONATION.create({
                data: {
                donation_code: generatedCode,
                donor_id: BigInt(donor_id),
                recipient_id: recipient_id ? BigInt(recipient_id) : null,
                donation_type,
                donation_name,
                donation_description,
                notes,
                donation_status: 'pending'
                }
            })

            if (donation_type === 'money' && amount) {
                await tx.dONATION_MONEY.create({
                data: {
                    donation_id: newDonation.donation_id,
                    amount: parseFloat(amount.toString()),
                    payment_method,
                    payment_status: 'unpaid'
                }
                })
            }

            await tx.dONATION_LOG.create({
                data: {
                donation_id: newDonation.donation_id,
                old_status: null,
                new_status: 'pending',
                changed_by_user_id: BigInt(donor.user_id),
                notes: 'Donation created'
                }
            })

            return newDonation
        })

        const completeDonation = await prisma.dONATION.findUnique({
        where: { donation_id: donation.donation_id },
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

        const safeDonation = serializeBigInts(completeDonation);
        return successResponse(safeDonation, 'Donation created successfully')
    } catch (error) {
        console.error('Error creating donation:', error)
        return errorResponse('Failed to create donation', 500)
    }
}

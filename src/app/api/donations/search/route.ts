import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { DonationCreateRequest } from '@/types/donation'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')
        const filters = {
        status: searchParams.get('status'),
        type: searchParams.get('type'),
        donor_id: searchParams.get('donor_id'),
        recipient_id: searchParams.get('recipient_id'),
        min_amount: searchParams.get('min_amount'),
        max_amount: searchParams.get('max_amount'),
        start_date: searchParams.get('start_date'),
        end_date: searchParams.get('end_date')
        }

        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10')))
        const skip = (page - 1) * limit

        let where: any = {}

        // Text search
        if (query && query.trim()) {
        where.OR = [
            { donation_name: { contains: query.trim(), mode: 'insensitive' } },
            { donation_code: { contains: query.trim(), mode: 'insensitive' } },
            { donation_description: { contains: query.trim(), mode: 'insensitive' } },
            { donor: { donor_name: { contains: query.trim(), mode: 'insensitive' } } },
            { recipient: { recipient_name: { contains: query.trim(), mode: 'insensitive' } } }
        ]
        }

        // Apply filters with validation
        if (filters.status && DonationValidators.validateDonationStatus(filters.status)) {
        where.donation_status = filters.status
        }

        if (filters.type) {
        where.donation_type = filters.type
        }

        if (filters.donor_id && DonationValidators.validateBigIntId(filters.donor_id)) {
        where.donor_id = BigInt(filters.donor_id)
        }

        if (filters.recipient_id && DonationValidators.validateBigIntId(filters.recipient_id)) {
        where.recipient_id = BigInt(filters.recipient_id)
        }

        // Date range filter
        if (filters.start_date || filters.end_date) {
        where.created_at = {}
        
        if (filters.start_date) {
            const startDate = new Date(filters.start_date)
            if (!isNaN(startDate.getTime())) {
            where.created_at.gte = startDate
            }
        }
        
        if (filters.end_date) {
            const endDate = new Date(filters.end_date)
            if (!isNaN(endDate.getTime())) {
            where.created_at.lte = endDate
            }
        }
        }

        // Amount range filter (for money donations)
        if (filters.min_amount || filters.max_amount) {
        where.money = {}
        
        if (filters.min_amount && DonationValidators.validateAmount(filters.min_amount)) {
            where.money.amount = { ...where.money.amount, gte: parseFloat(filters.min_amount) }
        }
        
        if (filters.max_amount && DonationValidators.validateAmount(filters.max_amount)) {
            where.money.amount = { ...where.money.amount, lte: parseFloat(filters.max_amount) }
        }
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
                recipient_type: true
                }
            },
            money: true,
            _count: {
                select: {
                feedbacks: true,
                logs: true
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
            },
            search_query: query,
            applied_filters: Object.fromEntries(
                Object.entries(filters).filter(([_, value]) => value !== null && value !== '')
            )
        });

        return successResponse(safeData)
    } catch (error) {
        console.error('Error searching donations:', error)
        return errorResponse('Failed to search donations', 500)
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: DonationCreateRequest = await request.json()
        const { 
        donation_code,
        donor_id,
        recipient_id,
        donation_type,
        donation_name,
        donation_description,
        notes,
        amount,
        payment_method
        } = body

        if (!donation_code || !donor_id || !donation_type || !donation_name) {
        return errorResponse('Missing required fields: donation_code, donor_id, donation_type, donation_name', 400)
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

        const existingDonation = await prisma.dONATION.findUnique({
        where: { donation_code }
        })

        if (existingDonation) {
        return errorResponse('Donation code already exists', 409)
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
        const newDonation = await tx.dONATION.create({
            data: {
            donation_code,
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
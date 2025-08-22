import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client' // Import Prisma
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import type { DonationCreateRequest } from '@/types/donation'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const period = searchParams.get('period') || '30' //days
        const startDate = searchParams.get('start_date')
        const endDate = searchParams.get('end_date')

        let dateFilter: { created_at: { gte: Date, lte?: Date } };
        let startDateForQuery: Date;
        let endDateForQuery: Date | null = null;
        
        if (startDate && endDate) {
            const start = new Date(startDate)
            const end = new Date(endDate)
            
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return errorResponse('Invalid date format. Use YYYY-MM-DD', 400)
            }
            
            // Set end of day for lte
            end.setHours(23, 59, 59, 999);

            dateFilter = { created_at: { gte: start, lte: end } }
            startDateForQuery = start;
            endDateForQuery = end;

        } else {
            const periodDays = parseInt(period)
            if (isNaN(periodDays) || periodDays < 1 || periodDays > 365) {
                return errorResponse('Period must be between 1 and 365 days', 400)
            }

            const daysAgo = new Date()
            daysAgo.setHours(0, 0, 0, 0);
            daysAgo.setDate(daysAgo.getDate() - periodDays)
            
            dateFilter = { created_at: { gte: daysAgo } }
            startDateForQuery = daysAgo;
        }

        // Mapping for enum to integer conversion in SQL
        const ratingCaseWhen = `
            CASE rating
                WHEN 'ONE' THEN 1
                WHEN 'TWO' THEN 2
                WHEN 'THREE' THEN 3
                WHEN 'FOUR' THEN 4
                WHEN 'FIVE' THEN 5
                ELSE 0
            END
        `;

        const [
        totalDonations,
        donationsByStatus,
        totalAmount,
        donationsByType,
        averageRatingResult
        ] = await Promise.all([
        prisma.dONATION.count({ where: dateFilter }),
        
        prisma.dONATION.groupBy({
            by: ['donation_status'],
            where: dateFilter,
            _count: { donation_status: true }
        }),
        
        prisma.dONATION_MONEY.aggregate({
            where: { donation: dateFilter },
            _sum: { amount: true },
            _avg: { amount: true },
            _count: { amount: true }
        }),
        
        prisma.dONATION.groupBy({
            by: ['donation_type'],
            where: dateFilter,
            _count: { donation_type: true }
        }),
        
        // Correct way to calculate average of an enum using a raw query
        prisma.$queryRaw<[{ avg_rating: number | null, count: bigint }]>`
            SELECT 
                AVG(${Prisma.raw(ratingCaseWhen)}) as avg_rating,
                COUNT(rating) as count
            FROM "FEEDBACK"
            WHERE donation_id IN (
                SELECT donation_id FROM "DONATION" WHERE created_at >= ${startDateForQuery}
                ${endDateForQuery ? Prisma.sql`AND created_at <= ${endDateForQuery}` : Prisma.empty}
            )
        `
        ])
        
        const averageRating = averageRatingResult[0];

        const statistics = {
        summary: {
            total_donations: totalDonations,
            total_amount: totalAmount._sum.amount || 0,
            average_amount: totalAmount._avg.amount || 0,
            total_money_donations: totalAmount._count,
            average_rating: averageRating.avg_rating || 0,
            total_ratings: Number(averageRating.count || 0)
        },
        by_status: donationsByStatus.reduce((acc, item) => {
            acc[item.donation_status] = item._count.donation_status
            return acc
        }, {} as Record<string, number>),
        by_type: donationsByType.reduce((acc, item) => {
            acc[item.donation_type] = item._count.donation_type
            return acc
        }, {} as Record<string, number>),
        period: {
            start_date: startDate,
            end_date: endDate,
            period_days: period
        }
        }

        return successResponse(statistics)
    } catch (error) {
        console.error('Error fetching donation statistics:', error)
        return errorResponse('Failed to fetch donation statistics', 500)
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
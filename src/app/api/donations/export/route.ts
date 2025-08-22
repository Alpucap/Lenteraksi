import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { DonationValidators } from '@/lib/validators'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const format = searchParams.get('format') || 'json'
        const startDate = searchParams.get('start_date')
        const endDate = searchParams.get('end_date')
        const status = searchParams.get('status')
        const maxRecords = Math.min(10000, parseInt(searchParams.get('max_records') || '1000'))

        if (!['json', 'csv'].includes(format)) {
        return errorResponse('Invalid format. Allowed formats: json, csv', 400)
        }

        let where: any = {}

        // Date filter
        if (startDate && endDate) {
        const start = new Date(startDate)
        const end = new Date(endDate)
        
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return errorResponse('Invalid date format. Use YYYY-MM-DD', 400)
        }

        where.created_at = {
            gte: start,
            lte: end
        }
        }

        // Status filter
        if (status && DonationValidators.validateDonationStatus(status)) {
        where.donation_status = status
        }

        const donations = await prisma.dONATION.findMany({
        where,
        take: maxRecords,
        include: {
            donor: {
            select: {
                donor_name: true,
                donor_email: true,
                donor_phone: true,
                donor_type: true,
                is_anonymous: true
            }
            },
            recipient: {
            select: {
                recipient_name: true,
                recipient_email: true,
                recipient_address: true,
                recipient_type: true
            }
            },
            money: true,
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
        })

        if (format === 'csv') {
        // Convert to CSV format
        const csvData = donations.map(donation => ({
            donation_code: donation.donation_code,
            donation_name: donation.donation_name,
            donation_type: donation.donation_type,
            donation_status: donation.donation_status,
            donor_name: donation.donor.is_anonymous ? 'Anonymous' : donation.donor.donor_name,
            donor_email: donation.donor.is_anonymous ? '' : donation.donor.donor_email,
            donor_type: donation.donor.donor_type,
            recipient_name: donation.recipient?.recipient_name || '',
            recipient_type: donation.recipient?.recipient_type || '',
            amount: donation.money?.amount || 0,
            payment_method: donation.money?.payment_method || '',
            payment_status: donation.money?.payment_status || '',
            feedback_count: donation.feedbacks.length,
            created_at: donation.created_at.toISOString(),
            updated_at: donation.updated_at.toISOString()
        }))

        return successResponse({
            format: 'csv',
            data: csvData,
            total_records: csvData.length,
            export_timestamp: new Date().toISOString()
        })
        }

        const safeDonations = serializeBigInts(donations);

        return successResponse({
        format: 'json',
        data: safeDonations,
        total_records: safeDonations.length,
        export_timestamp: new Date().toISOString(),
        filters: {
            start_date: startDate,
            end_date: endDate,
            status: status
        }
        })
    } catch (error) {
        console.error('Error exporting donations:', error)
        return errorResponse('Failed to export donations', 500)
    }
}
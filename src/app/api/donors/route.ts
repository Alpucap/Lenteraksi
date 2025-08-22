import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search')

        const skip = (page - 1) * limit

        const where = {
        ...(search && {
            OR: [
            { donor_name: { contains: search, mode: 'insensitive' as const } },
            { donor_email: { contains: search, mode: 'insensitive' as const } }
            ]
        })
        }

        const [donors, total] = await Promise.all([
        prisma.dONOR.findMany({
            where,
            skip,
            take: limit,
            include: {
            user: {
                select: {
                user_name: true,
                user_email: true
                }
            },
            banks: true
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.dONOR.count({ where })
        ])

        const safeData = serializeBigInts({
            donors,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        return errorResponse('Failed to fetch donors')
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { user_id, donor_name, donor_email, donor_phone, donor_type, is_anonymous, notes } = body

        if (!user_id || !donor_name) {
        return errorResponse('Missing required fields: user_id, donor_name', 400)
        }

        const donor = await prisma.$transaction(async (tx) => {
            const sequence_prefix = 'DNR';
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

            const newDonor = await tx.dONOR.create({
                data: {
                    user_id: BigInt(user_id),
                    donor_code: generatedCode,
                    donor_name,
                    donor_email,
                    donor_phone,
                    donor_type,
                    is_anonymous: is_anonymous || false,
                    notes
                },
                include: {
                    user: {
                    select: {
                        user_name: true,
                        user_email: true
                    }
                    }
                }
            });

            return newDonor;
        });

        const safeDonor = serializeBigInts(donor);
        return successResponse(safeDonor, 'Donor created successfully')
    } catch (error) {
        return errorResponse('Failed to create donor')
    }
}
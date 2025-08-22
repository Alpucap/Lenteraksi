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
        const type = searchParams.get('type')

        const skip = (page - 1) * limit

        const where = {
        ...(search && {
            OR: [
            { recipient_name: { contains: search, mode: 'insensitive' as const } },
            { recipient_email: { contains: search, mode: 'insensitive' as const } }
            ]
        }),
        ...(type && { recipient_type: type as any })
        }

        const [recipients, total] = await Promise.all([
        prisma.rECIPIENT.findMany({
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
        prisma.rECIPIENT.count({ where })
        ])

        const safeData = serializeBigInts({
            recipients,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        return errorResponse('Failed to fetch recipients')
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { 
        user_id, 
        recipient_name, 
        recipient_address,
        recipient_phone_number,
        recipient_email,
        recipient_type,
        photo_url,
        notes 
        } = body

        if (!user_id || !recipient_name || !recipient_address) {
        return errorResponse('Missing required fields', 400)
        }

        const recipient = await prisma.$transaction(async (tx) => {
            const sequence_prefix = 'RCP';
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

            const newRecipient = await tx.rECIPIENT.create({
                data: {
                    user_id: BigInt(user_id), 
                    recipient_code: generatedCode,
                    recipient_name,
                    recipient_address,
                    recipient_phone_number,
                    recipient_email,
                    recipient_type,
                    photo_url,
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

            return newRecipient;
        });
        
        const safeRecipient = serializeBigInts(recipient);

        return successResponse(safeRecipient, 'Recipient created successfully')
    } catch (error) {
        return errorResponse('Failed to create recipient')
    }
}

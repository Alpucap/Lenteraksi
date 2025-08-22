import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search')
        const role = searchParams.get('role')

        const skip = (page - 1) * limit

        const where = {
        ...(search && {
            OR: [
            { user_name: { contains: search, mode: 'insensitive' as const } },
            { user_email: { contains: search, mode: 'insensitive' as const } }
            ]
        }),
        ...(role && { role: role as any })
        }

        const [users, total] = await Promise.all([
        prisma.uSER.findMany({
            where,
            skip,
            take: limit,
            select: {
            user_id: true,
            user_code: true,
            user_name: true,
            user_email: true,
            role: true,
            phone_number: true,
            is_active: true,
            created_at: true,
            updated_at: true
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.uSER.count({ where })
        ])
        
        const safeData = serializeBigInts({
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

        return successResponse(safeData)
    } catch (error) {
        return errorResponse('Failed to fetch users')
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { user_name, user_email, user_password, role, phone_number } = body

        if (!user_name || !user_email || !user_password || !role) {
        return errorResponse('Missing required fields', 400)
        }

        const existingUser = await prisma.uSER.findUnique({
            where: { user_email }
        })

        if (existingUser) {
        return errorResponse('User with this email already exists', 400)
        }

        const hashedPassword = await bcrypt.hash(user_password, 10)

        const user = await prisma.$transaction(async (tx) => {
            const sequence_prefix = 'USR';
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

            const newUser = await tx.uSER.create({
                data: {
                    user_code: generatedCode,
                    user_name,
                    user_email,
                    user_password: hashedPassword,
                    role,
                    phone_number
                },
                select: {
                    user_id: true,
                    user_code: true,
                    user_name: true,
                    user_email: true,
                    role: true,
                    phone_number: true,
                    is_active: true,
                    created_at: true
                }
            });

            return newUser;
        });

        const safeUser = serializeBigInts(user);

        return successResponse(safeUser, 'User created successfully')
    } catch (error) {
        return errorResponse('Failed to create user')
    }
}

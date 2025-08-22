import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/response'
import { serializeBigInts } from '@/lib/utils' // 1. Impor helper
import bcrypt from 'bcryptjs'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const user = await prisma.uSER.findUnique({
        where: { user_id: BigInt(params.id) },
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
        }
        })

        if (!user) {
        return errorResponse('User not found', 404)
        }

        // 2. Serialize hasil sebelum dikirim sebagai respons
        const safeUser = serializeBigInts(user);

        return successResponse(safeUser)
    } catch (error) {
        return errorResponse('Failed to fetch user')
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { user_name, user_email, role, phone_number, is_active, user_password } = body

        // Check if user exists
        const existingUser = await prisma.uSER.findUnique({
        where: { user_id: BigInt(params.id) }
        })

        if (!existingUser) {
        return errorResponse('User not found', 404)
        }

        // Check email uniqueness if changed
        if (user_email && user_email !== existingUser.user_email) {
        const emailExists = await prisma.uSER.findUnique({
            where: { user_email }
        })
        if (emailExists) {
            return errorResponse('Email already exists', 400)
        }
        }

        const updateData: any = {
        ...(user_name && { user_name }),
        ...(user_email && { user_email }),
        ...(role && { role }),
        ...(phone_number !== undefined && { phone_number }),
        ...(is_active !== undefined && { is_active })
        }

        // Hash new password if provided
        if (user_password) {
        updateData.user_password = await bcrypt.hash(user_password, 10)
        }

        const user = await prisma.uSER.update({
        where: { user_id: BigInt(params.id) },
        data: updateData,
        select: {
            user_id: true,
            user_code: true,
            user_name: true,
            user_email: true,
            role: true,
            phone_number: true,
            is_active: true,
            updated_at: true
        }
        })

        // 3. Serialize hasil sebelum dikirim sebagai respons
        const safeUser = serializeBigInts(user);

        return successResponse(safeUser, 'User updated successfully')
    } catch (error) {
        return errorResponse('Failed to update user')
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const user = await prisma.uSER.findUnique({
        where: { user_id: BigInt(params.id) }
        })

        if (!user) {
        return errorResponse('User not found', 404)
        }

        await prisma.uSER.delete({
        where: { user_id: BigInt(params.id) }
        })

        // Tidak ada data BigInt yang dikembalikan, jadi tidak perlu serialize
        return successResponse(null, 'User deleted successfully')
    } catch (error) {
        return errorResponse('Failed to delete user')
    }
}
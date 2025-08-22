//Under Construction ~ Hans

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    if (request.nextUrl.pathname.startsWith('/api/auth')) {
        return NextResponse.next()
    }

    const token = request.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/api/:path*']
}

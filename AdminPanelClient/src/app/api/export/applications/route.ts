import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { env } from '@/config/env'

export async function GET(request: NextRequest) {
	try {
		const cookieStore = await cookies()
		const cookieHeader = cookieStore.toString()

		const headersList = request.headers
		const clientIp =
			headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
			headersList.get('x-real-ip')?.trim() ||
			''
		const clientUa = headersList.get('user-agent')?.trim() || ''

		const searchParams = request.nextUrl.searchParams.toString()
		const url = `${env.INTERNAL_BACKEND_URL}/applications/export/excel${
			searchParams ? `?${searchParams}` : ''
		}`

		const response = await fetch(url, {
			headers: {
				...(cookieHeader ? { Cookie: cookieHeader } : {}),
				...(clientIp
					? { 'x-forwarded-for': clientIp, 'x-real-ip': clientIp }
					: {}),
				...(clientUa ? { 'x-client-user-agent': clientUa } : {}),
			},
		})

		if (!response.ok) {
			return new NextResponse('Failed to export applications', {
				status: response.status,
			})
		}

		const headers = new Headers()
		headers.set(
			'Content-Type',
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		)
		headers.set(
			'Content-Disposition',
			response.headers.get('Content-Disposition') ||
				'attachment; filename="barsam_applications.xlsx"',
		)

		return new NextResponse(response.body, {
			status: 200,
			headers,
		})
	} catch {
		return new NextResponse('Internal error during excel stream', {
			status: 500,
		})
	}
}

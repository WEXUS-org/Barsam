import 'server-only'
import { cookies, headers } from 'next/headers'
import { env } from '@/config/env'
import { IApiResponse, FetchResult } from '@/types/api'

export async function serverFetch<T>(
	endpoint: string,
	options: RequestInit = {},
): Promise<FetchResult<T>> {
	try {
		let cookieHeader = ''
		try {
			const cookieStore = await cookies()
			cookieHeader = cookieStore.toString()
		} catch {
			// Context where cookies are unavailable (e.g., static generation)
		}

		let clientIp = ''
		let clientUa = ''
		try {
			const headersList = await headers()
			clientIp =
				headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
				headersList.get('x-real-ip')?.trim() ||
				''
			clientUa = headersList.get('user-agent')?.trim() || ''
		} catch {
			// Context where headers are unavailable (e.g., static generation)
		}

		const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
		const url = `${env.INTERNAL_BACKEND_URL}${cleanEndpoint}`

		let extraHeaders: Record<string, string> = {}
		if (options.headers) {
			if (options.headers instanceof Headers) {
				extraHeaders = Object.fromEntries(options.headers.entries())
			} else if (Array.isArray(options.headers)) {
				extraHeaders = Object.fromEntries(options.headers)
			} else {
				extraHeaders = options.headers as Record<string, string>
			}
		}

		const requestHeaders: Record<string, string> = {
			'Content-Type': 'application/json',
			Accept: 'application/json',
			...(cookieHeader ? { Cookie: cookieHeader } : {}),
			...(clientIp ? { 'x-forwarded-for': clientIp, 'x-real-ip': clientIp } : {}),
			...(clientUa ? { 'x-client-user-agent': clientUa } : {}),
			...extraHeaders,
		}

		const response = await fetch(url, {
			...options,
			headers: requestHeaders,
		})

		let responseBody: IApiResponse<T> | null = null
		try {
			responseBody = await response.json()
		} catch {
			// Payload is not JSON (e.g., 502 Bad Gateway HTML from proxy)
		}

		if (!response.ok) {
			const errorMessage =
				responseBody?.message ||
				`Upstream service error: HTTP ${response.status} ${response.statusText}`

			return {
				data: null,
				error: errorMessage,
				status: response.status,
			}
		}

		// Automatically unwrap standard IApiResponse envelope
		const unwrappedData =
			responseBody?.data !== undefined
				? (responseBody.data as T)
				: (responseBody as unknown as T)

		return {
			data: unwrappedData ?? null,
			error: null,
			status: response.status,
			meta: responseBody?.meta,
		}
	} catch (err) {
		return {
			data: null,
			error:
				err instanceof Error
					? err.message
					: 'Internal network communication error with upstream gateway',
			status: 500,
		}
	}
}

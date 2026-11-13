import 'server-only'
import { cookies } from 'next/headers'
import { env } from '@/config/env'
import { IApiResponse, FetchResult } from '@/types/api'

export async function serverFetch<T>(
	endpoint: string,
	options: RequestInit = {},
): Promise<FetchResult<T>> {
	try {
		const cookieStore = await cookies()
		const cookieHeader = cookieStore.toString()

		const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
		const url = `${env.INTERNAL_BACKEND_URL}${cleanEndpoint}`

		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
			Accept: 'application/json',
			...(cookieHeader ? { Cookie: cookieHeader } : {}),
			...((options.headers as Record<string, string>) || {}),
		}

		const response = await fetch(url, {
			...options,
			headers,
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
			responseBody?.data !== undefined ? (responseBody.data as T) : ((responseBody as unknown) as T)

		return {
			data: unwrappedData ?? null,
			error: null,
			status: response.status,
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

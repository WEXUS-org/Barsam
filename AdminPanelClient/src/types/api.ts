/**
 * Standard upstream envelope returned by BarsamCore
 */
export interface IApiResponse<T = unknown> {
	success: boolean
	data?: T
	message?: string
	meta?: Record<string, unknown>
}

/**
 * Standard result returned by serverFetch client
 */
export interface FetchResult<T> {
	data: T | null
	error: string | null
	status: number
	meta?: Record<string, unknown>
}

/**
 * Standard state returned by Server Actions to client forms
 */
export interface ActionResult<T = unknown> {
	success: boolean
	data?: T
	message?: string
	errors?: Record<string, string[]>
}

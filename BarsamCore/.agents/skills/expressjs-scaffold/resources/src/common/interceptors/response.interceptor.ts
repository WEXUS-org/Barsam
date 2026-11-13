import { Response } from 'express'

export interface IApiResponse<T = unknown> {
	success: boolean
	data?: T
	message?: string
	meta?: Record<string, unknown>
}

export interface IResponseOptions<T = unknown> {
	statusCode?: number
	data?: T
	message?: string
	meta?: Record<string, unknown>
}

/**
 * Standardized response interceptor function to send uniform API success responses.
 */
export const sendResponse = <T>(
	res: Response,
	options: IResponseOptions<T>,
): Response => {
	const statusCode = options.statusCode || 200

	const responseBody: IApiResponse<T> = {
		success: true,
		...(options.message !== undefined && { message: options.message }),
		...(options.data !== undefined && { data: options.data }),
		...(options.meta !== undefined && { meta: options.meta }),
	}

	return res.status(statusCode).json(responseBody)
}

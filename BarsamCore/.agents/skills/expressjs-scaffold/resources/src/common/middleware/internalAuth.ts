import { Request, Response, NextFunction } from 'express'
import crypto from 'crypto'
import { CustomError } from '../exceptions/customError'
import { env } from '../config/env'

export const requireInternalApiKey = (
	req: Request,
	_res: Response,
	next: NextFunction,
) => {
	const apiKey = req.headers['x-internal-api-key']
	const internalApiKey = env.INTERNAL_API_KEY

	if (!apiKey || typeof apiKey !== 'string') {
		return next(
			new CustomError(401, 'Unauthorized: Invalid internal API key'),
		)
	}

	const providedHash = crypto.createHash('sha256').update(apiKey).digest()
	const expectedHash = crypto
		.createHash('sha256')
		.update(internalApiKey)
		.digest()

	if (!crypto.timingSafeEqual(providedHash, expectedHash)) {
		return next(
			new CustomError(401, 'Unauthorized: Invalid internal API key'),
		)
	}

	next()
}

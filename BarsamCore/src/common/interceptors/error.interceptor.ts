import { Request, Response, NextFunction } from 'express'
import { validationResult } from 'express-validator'
import { CustomError } from '../exceptions/customError'
import { logger } from '../tools/logger'

export const validationErrorhandler = (
	req: Request,
	_res: Response,
	next: NextFunction,
): void => {
	const errors = validationResult(req)
	if (!errors.isEmpty()) {
		const firstError = errors.array({ onlyFirstError: true })[0]
		throw new CustomError(422, firstError.msg)
	}
	next()
}

export const errorHandler404 = (
	req: Request,
	_res: Response,
	next: NextFunction,
): void => {
	next(
		new CustomError(404, `Requested route '${req.originalUrl}' not found.`),
	)
}

export const errorController = (
	err: Error | CustomError,
	req: Request,
	res: Response,
	_next: NextFunction,
): void => {
	let statusCode = 500

	if (err instanceof CustomError) {
		statusCode = err.statusCode || err.status || 500
	} else if (
		'statusCode' in err &&
		typeof (err as { statusCode: unknown }).statusCode === 'number'
	) {
		statusCode = (err as { statusCode: number }).statusCode
	} else if (
		'status' in err &&
		typeof (err as { status: unknown }).status === 'number'
	) {
		statusCode = (err as { status: number }).status
	}

	const message = err.message || 'Internal server error occurred.'

	logger.error(message, 'ErrorHandler', {
		statusCode,
		path: req.originalUrl,
		method: req.method,
		stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
	})

	res.status(statusCode).json({
		message,
	})
}

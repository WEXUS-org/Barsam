import { param, ValidationChain } from 'express-validator'

export const revokeSessionValidator: ValidationChain[] = [
	param('sessionId')
		.trim()
		.notEmpty()
		.withMessage('Session ID parameter is required.')
		.isString()
		.withMessage('Session ID must be a string.'),
]

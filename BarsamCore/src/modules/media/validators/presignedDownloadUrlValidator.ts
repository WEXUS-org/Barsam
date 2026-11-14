import { query, ValidationChain } from 'express-validator'

export const presignedDownloadUrlValidator: ValidationChain[] = [
	query('key')
		.trim()
		.notEmpty()
		.withMessage('Query parameter key is required.')
		.isString()
		.withMessage('Query parameter key must be a string.'),
]

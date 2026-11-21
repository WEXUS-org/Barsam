import { param, ValidationChain } from 'express-validator'

export const getPlanByIdValidator: ValidationChain[] = [
	param('idOrSlug')
		.trim()
		.notEmpty()
		.withMessage('Plan ID or slug identifier is required.')
		.isString()
		.withMessage('Plan ID or slug must be a valid string.'),
]

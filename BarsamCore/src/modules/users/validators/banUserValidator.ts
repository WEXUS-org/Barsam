import { param, ValidationChain } from 'express-validator'

export const banUserValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('User ID is required.')
		.isMongoId()
		.withMessage('Invalid user ID format.'),
]

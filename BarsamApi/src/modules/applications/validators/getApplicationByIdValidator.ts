import { param, ValidationChain } from 'express-validator'

export const getApplicationByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Application ID is required.')
		.isMongoId()
		.withMessage('Invalid application ID format.'),
]

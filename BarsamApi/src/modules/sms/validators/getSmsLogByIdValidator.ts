import { param, ValidationChain } from 'express-validator'

export const getSmsLogByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Log ID is required.')
		.isMongoId()
		.withMessage('Invalid log ID format.'),
]

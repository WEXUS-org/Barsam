import { param, ValidationChain } from 'express-validator'

export const deletePlanValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Plan ID is required.')
		.isMongoId()
		.withMessage('Invalid plan ID format.'),
]

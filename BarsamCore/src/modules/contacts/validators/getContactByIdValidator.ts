import { param, ValidationChain } from 'express-validator'

export const getContactByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Contact ID is required.')
		.isMongoId()
		.withMessage('Invalid contact ID format.'),
]

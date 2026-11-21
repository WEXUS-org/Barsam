import { param, body, ValidationChain } from 'express-validator'

export const updateUserStatusValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('User ID is required.')
		.isMongoId()
		.withMessage('Invalid user ID format.'),

	body('status')
		.trim()
		.notEmpty()
		.withMessage('Status is required.')
		.toUpperCase()
		.isIn(['ACTIVE', 'BANNED', 'DEACTIVATED'])
		.withMessage('Status must be one of: ACTIVE, BANNED, DEACTIVATED.'),
]

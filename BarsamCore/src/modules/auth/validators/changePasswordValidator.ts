import { body, ValidationChain } from 'express-validator'

export const changePasswordValidator: ValidationChain[] = [
	body('oldPassword')
		.notEmpty()
		.withMessage('Field oldPassword is required.')
		.isString()
		.withMessage('Field oldPassword must be a string.')
		.isLength({ min: 8 })
		.withMessage('Field oldPassword must be at least 8 characters long.'),

	body('newPassword')
		.notEmpty()
		.withMessage('Field newPassword is required.')
		.isString()
		.withMessage('Field newPassword must be a string.')
		.isLength({ min: 8 })
		.withMessage('Field newPassword must be at least 8 characters long.'),

	body('revokeAll')
		.optional({ values: 'null' })
		.isBoolean()
		.withMessage('Field revokeAll must be a boolean.')
		.toBoolean(),
]

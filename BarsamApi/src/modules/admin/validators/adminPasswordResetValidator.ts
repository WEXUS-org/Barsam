import { body, ValidationChain } from 'express-validator'

export const adminPasswordResetValidator: ValidationChain[] = [
	body('preAuthToken')
		.trim()
		.notEmpty()
		.withMessage('Field preAuthToken is required.')
		.isString()
		.withMessage('Field preAuthToken must be a string.')
		.isLength({ min: 32, max: 128 })
		.withMessage('Invalid preAuthToken format.'),

	body('password')
		.notEmpty()
		.withMessage('Field password is required.')
		.isString()
		.withMessage('Field password must be a string.')
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),
]

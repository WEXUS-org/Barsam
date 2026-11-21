import { body, ValidationChain } from 'express-validator'

export const verify2FaValidator: ValidationChain[] = [
	body('preAuthToken')
		.trim()
		.notEmpty()
		.withMessage('Field preAuthToken is required.')
		.isString()
		.withMessage('Field preAuthToken must be a string.')
		.isLength({ min: 32, max: 128 })
		.withMessage('Invalid preAuthToken format.'),

	body('password')
		.optional({ values: 'null' })
		.isString()
		.withMessage('Field password must be a string.')
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),

	body('code')
		.optional({ values: 'null' })
		.trim()
		.isNumeric()
		.withMessage('Field code must be numeric.')
		.isLength({ min: 5, max: 5 })
		.withMessage('Field code must be exactly 5 digits.'),
]

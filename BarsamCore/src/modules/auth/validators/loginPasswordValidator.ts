import { body, ValidationChain } from 'express-validator'

export const loginPasswordValidator: ValidationChain[] = [
	body('phone')
		.if(body('preAuthToken').not().exists())
		.trim()
		.notEmpty()
		.withMessage(
			'Field phone is required when preAuthToken is not provided.',
		)
		.isString()
		.withMessage('Field phone must be a string.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('preAuthToken')
		.if(body('phone').not().exists())
		.trim()
		.notEmpty()
		.withMessage(
			'Field preAuthToken is required when phone is not provided.',
		)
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

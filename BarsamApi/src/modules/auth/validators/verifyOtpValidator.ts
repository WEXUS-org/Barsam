import { body, ValidationChain } from 'express-validator'

export const verifyOtpValidator: ValidationChain[] = [
	body('phone')
		.trim()
		.notEmpty()
		.withMessage('Field phone is required.')
		.isString()
		.withMessage('Field phone must be a string.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('code')
		.trim()
		.notEmpty()
		.withMessage('Field code is required.')
		.isNumeric()
		.withMessage('Field code must be numeric.')
		.isLength({ min: 5, max: 5 })
		.withMessage('Field code must be exactly 5 digits.'),
]

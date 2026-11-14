import { body, ValidationChain } from 'express-validator'

export const requestApplicationOtpValidator: ValidationChain[] = [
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
]

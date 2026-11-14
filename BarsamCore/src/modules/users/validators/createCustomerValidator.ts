import { body, ValidationChain } from 'express-validator'

export const createCustomerValidator: ValidationChain[] = [
	body('phone')
		.trim()
		.notEmpty()
		.withMessage('Field phone is required.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('name')
		.trim()
		.notEmpty()
		.withMessage('Field name is required.')
		.isLength({ min: 2, max: 100 })
		.withMessage('Name must be between 2 and 100 characters.'),

	body('email')
		.optional({ nullable: true, checkFalsy: true })
		.trim()
		.isEmail()
		.withMessage('Invalid email address format.')
		.normalizeEmail(),
]

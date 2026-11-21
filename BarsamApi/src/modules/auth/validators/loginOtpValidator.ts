import { body, ValidationChain } from 'express-validator'

export const loginOtpValidator: ValidationChain[] = [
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

	body('code')
		.if(body('phone').exists().notEmpty())
		.trim()
		.notEmpty()
		.withMessage('Field code is required.')
		.isNumeric()
		.withMessage('Field code must be numeric.')
		.isLength({ min: 5, max: 5 })
		.withMessage('Field code must be exactly 5 digits.'),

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

	body('code')
		.if(
			(_value, { req }) =>
				Boolean(req.body.preAuthToken) && !req.body.phone,
		)
		.optional({ values: 'null' })
		.trim()
		.isNumeric()
		.withMessage('Field code must be numeric.')
		.isLength({ min: 5, max: 5 })
		.withMessage('Field code must be exactly 5 digits.'),

	body('referralCode')
		.optional({ values: 'null' })
		.trim()
		.isString()
		.withMessage('Field referralCode must be a string.'),

	body('referredBy')
		.optional({ values: 'null' })
		.trim()
		.isString()
		.withMessage('Field referredBy must be a string.'),
]

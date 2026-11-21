import { param, body, ValidationChain } from 'express-validator'

export const updateOperatorValidator: ValidationChain[] = [
	param('id').isMongoId().withMessage('Invalid operator ID format.'),

	body('phone')
		.optional({ values: 'null' })
		.trim()
		.isString()
		.withMessage('Field phone must be a string.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('name')
		.optional({ values: 'null' })
		.trim()
		.isString()
		.withMessage('Field name must be a string.')
		.isLength({ min: 2, max: 100 })
		.withMessage('Name must be between 2 and 100 characters.'),

	body('email')
		.optional({ values: 'null' })
		.trim()
		.isEmail()
		.withMessage('Invalid email format.')
		.normalizeEmail()
		.toLowerCase(),

	body('password')
		.optional({ values: 'null' })
		.isString()
		.withMessage('Field password must be a string.')
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),

	body('gender')
		.optional({ values: 'null' })
		.trim()
		.toUpperCase()
		.isIn(['MALE', 'FEMALE', 'OTHER'])
		.withMessage('Invalid gender. Allowed values: MALE, FEMALE, OTHER.'),

	body('birthDate')
		.optional({ values: 'null' })
		.isInt({ min: 1 })
		.withMessage('Birth date must be a positive integer timestamp.')
		.toInt(),

	body('status')
		.optional({ values: 'null' })
		.trim()
		.toUpperCase()
		.isIn(['ACTIVE', 'BANNED', 'DEACTIVATED'])
		.withMessage('Status must be one of: ACTIVE, BANNED, DEACTIVATED.'),

	body('twoFactorEnabled')
		.optional({ values: 'null' })
		.isBoolean()
		.withMessage('Field twoFactorEnabled must be a boolean.')
		.toBoolean(),

	body('metaData')
		.optional({ values: 'null' })
		.isObject()
		.withMessage('Field metaData must be an object.'),
]

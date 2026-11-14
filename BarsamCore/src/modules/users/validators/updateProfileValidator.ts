import { body, ValidationChain } from 'express-validator'

export const updateProfileValidator: ValidationChain[] = [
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

	body('metaData')
		.optional({ values: 'null' })
		.isObject()
		.withMessage('Field metaData must be an object.'),
]

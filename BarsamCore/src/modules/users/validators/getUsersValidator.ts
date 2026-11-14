import { query, ValidationChain } from 'express-validator'

export const getUsersValidator: ValidationChain[] = [
	query('page')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Page must be a positive integer.')
		.toInt(),

	query('limit')
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage('Limit must be an integer between 1 and 100.')
		.toInt(),

	query('status')
		.optional()
		.trim()
		.toUpperCase()
		.isIn(['ACTIVE', 'BANNED', 'DEACTIVATED'])
		.withMessage('Status must be one of: ACTIVE, BANNED, DEACTIVATED.'),

	query('role')
		.optional()
		.trim()
		.toUpperCase()
		.isIn(['ADMIN', 'CUSTOMER', 'OPERATOR', 'APPLICANT'])
		.withMessage(
			'Role must be one of: ADMIN, CUSTOMER, OPERATOR, APPLICANT.',
		),

	query('search')
		.optional()
		.trim()
		.isString()
		.withMessage('Search query must be a string.'),
]

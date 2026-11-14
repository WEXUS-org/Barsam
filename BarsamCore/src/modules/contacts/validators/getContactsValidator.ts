import { query, ValidationChain } from 'express-validator'
import { CONTACT_STATUSES, CONTACT_SUBJECTS } from '../contact.model'

export const getContactsValidator: ValidationChain[] = [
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
		.optional({ checkFalsy: true })
		.trim()
		.isIn(CONTACT_STATUSES)
		.withMessage(`Status must be one of: ${CONTACT_STATUSES.join(', ')}.`),

	query('subject')
		.optional({ checkFalsy: true })
		.trim()
		.isIn(CONTACT_SUBJECTS)
		.withMessage(`Subject must be one of: ${CONTACT_SUBJECTS.join(', ')}.`),

	query('search')
		.optional({ checkFalsy: true })
		.trim()
		.isString()
		.withMessage('Search query must be a string.'),

	query('startDate')
		.optional({ checkFalsy: true })
		.isISO8601()
		.withMessage('startDate must be a valid ISO 8601 date string.')
		.toDate(),

	query('endDate')
		.optional({ checkFalsy: true })
		.isISO8601()
		.withMessage('endDate must be a valid ISO 8601 date string.')
		.toDate(),
]

import { query, ValidationChain } from 'express-validator'
import { AUDIT_LOG_ACTIONS } from '../audit-log.model'

export const getAuditLogsValidator: ValidationChain[] = [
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

	query('action')
		.optional()
		.trim()
		.isIn(AUDIT_LOG_ACTIONS)
		.withMessage(`Action must be one of: ${AUDIT_LOG_ACTIONS.join(', ')}.`),

	query('userId')
		.optional()
		.trim()
		.isMongoId()
		.withMessage('Invalid userId format.'),

	query('startDate')
		.optional()
		.isISO8601()
		.withMessage('startDate must be a valid ISO 8601 date string.')
		.toDate(),

	query('endDate')
		.optional()
		.isISO8601()
		.withMessage('endDate must be a valid ISO 8601 date string.')
		.toDate(),
]

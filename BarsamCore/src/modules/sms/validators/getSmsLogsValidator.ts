import { query, ValidationChain } from 'express-validator'
import { SmsProviderFactory } from '../../../common/adapters/smsProvider.factory'

export const getSmsLogsValidator: ValidationChain[] = [
	query('page')
		.optional()
		.isInt({ min: 1 })
		.withMessage(
			'Query param page must be an integer greater than or equal to 1.',
		)
		.toInt(),

	query('limit')
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage('Query param limit must be an integer between 1 and 100.')
		.toInt(),

	query('provider')
		.optional()
		.trim()
		.toUpperCase()
		.custom((value: string) => {
			const supported = SmsProviderFactory.getSupportedProviders()
			if (!supported.includes(value)) {
				throw new Error(
					`Query param provider '${value}' is invalid. Supported: ${supported.join(', ')}.`,
				)
			}
			return true
		}),

	query('mobile')
		.optional()
		.trim()
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Query param mobile must follow E.164 standard (+989XXXXXXXXX).',
		),

	query('status')
		.optional()
		.trim()
		.toUpperCase()
		.isIn(['PENDING', 'SENT', 'FAILED'])
		.withMessage(
			"Query param status must be one of: 'PENDING', 'SENT', 'FAILED'.",
		),
]

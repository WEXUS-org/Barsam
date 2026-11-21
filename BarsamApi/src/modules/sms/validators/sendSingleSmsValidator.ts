import { body, ValidationChain } from 'express-validator'
import { SmsProviderFactory } from '../../../common/adapters/smsProvider.factory'

export const sendSingleSmsValidator: ValidationChain[] = [
	body('provider')
		.trim()
		.notEmpty()
		.withMessage('Field provider is required.')
		.isString()
		.withMessage('Field provider must be a string.')
		.toUpperCase()
		.custom((value: string) => {
			const supported = SmsProviderFactory.getSupportedProviders()
			if (!supported.includes(value)) {
				throw new Error(
					`Invalid provider '${value}'. Supported providers: ${supported.join(', ')}.`,
				)
			}
			return true
		}),

	body('mobile')
		.trim()
		.notEmpty()
		.withMessage('Field mobile is required.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid mobile number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('templateId')
		.notEmpty()
		.withMessage('Field templateId is required.')
		.isInt({ min: 1 })
		.withMessage('Field templateId must be a positive integer.')
		.toInt(),

	body('parameters')
		.isArray({ min: 1 })
		.withMessage('Field parameters must be an array with at least 1 item.'),

	body('parameters.*.name')
		.trim()
		.notEmpty()
		.withMessage('Parameter name is required and cannot be empty.')
		.isString()
		.withMessage('Parameter name must be a string.'),

	body('parameters.*.value')
		.notEmpty()
		.withMessage('Parameter value is required and cannot be empty.')
		.custom((val) => {
			if (typeof val !== 'string' && typeof val !== 'number') {
				throw new Error('Parameter value must be a string or number.')
			}
			if (typeof val === 'string' && val.trim().length === 0) {
				throw new Error('Parameter value cannot be empty whitespace.')
			}
			return true
		})
		.customSanitizer((val: unknown) => {
			return String(val).trim()
		}),
]

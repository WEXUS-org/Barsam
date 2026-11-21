import { param, ValidationChain } from 'express-validator'

export const trackApplicationValidator: ValidationChain[] = [
	param('trackingNumber')
		.trim()
		.notEmpty()
		.withMessage('Tracking number is required.')
		.isString()
		.withMessage('Tracking number must be a string.')
		.matches(/^BRS-\d{4}-[A-Z0-9]{4,6}$/i)
		.withMessage(
			'Tracking number format is invalid (e.g. BRS-1405-XXXXX).',
		),
]

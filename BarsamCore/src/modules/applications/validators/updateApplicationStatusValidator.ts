import { param, body, ValidationChain } from 'express-validator'
import { APPLICATION_STATUSES } from '../application.model'

export const updateApplicationStatusValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Application ID is required.')
		.isMongoId()
		.withMessage('Invalid application ID format.'),

	body('status')
		.trim()
		.notEmpty()
		.withMessage('Status is required.')
		.isIn(APPLICATION_STATUSES)
		.withMessage(
			`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
		),

	body('adminNotes')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Admin notes must be a string.'),
]

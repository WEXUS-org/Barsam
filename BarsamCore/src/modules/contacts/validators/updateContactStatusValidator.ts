import { param, body, ValidationChain } from 'express-validator'
import { CONTACT_STATUSES } from '../contact.model'

export const updateContactStatusValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Contact ID is required.')
		.isMongoId()
		.withMessage('Invalid contact ID format.'),

	body('status')
		.trim()
		.notEmpty()
		.withMessage('Status is required.')
		.isIn(CONTACT_STATUSES)
		.withMessage(`Status must be one of: ${CONTACT_STATUSES.join(', ')}.`),

	body('adminNotes')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Admin notes must be a string.'),
]

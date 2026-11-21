import { body, ValidationChain } from 'express-validator'
import { CONTACT_SUBJECTS } from '../contact.model'

export const submitContactValidator: ValidationChain[] = [
	body('fullName')
		.trim()
		.notEmpty()
		.withMessage('Full name is required.')
		.isLength({ min: 2, max: 100 })
		.withMessage('Full name must be between 2 and 100 characters.'),

	body('phone')
		.trim()
		.notEmpty()
		.withMessage('Phone is required.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('subject')
		.trim()
		.notEmpty()
		.withMessage('Subject is required.')
		.isIn(CONTACT_SUBJECTS)
		.withMessage(`Subject must be one of: ${CONTACT_SUBJECTS.join(', ')}.`),

	body('message')
		.trim()
		.notEmpty()
		.withMessage('Message is required.')
		.isLength({ min: 5, max: 2000 })
		.withMessage('Message must be between 5 and 2000 characters.'),

	body('website_hp')
		.optional()
		.custom((val) => {
			if (val && String(val).trim() !== '') {
				throw new Error('Spam bot activity detected.')
			}
			return true
		}),
]

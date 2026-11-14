import { param, ValidationChain } from 'express-validator'

export const getAnnouncementBySlugValidator: ValidationChain[] = [
	param('slug')
		.trim()
		.notEmpty()
		.withMessage('Announcement slug is required.')
		.isString()
		.withMessage('Announcement slug must be a string.'),
]

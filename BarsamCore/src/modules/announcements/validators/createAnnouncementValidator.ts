import { body, ValidationChain } from 'express-validator'

export const createAnnouncementValidator: ValidationChain[] = [
	body('title').trim().notEmpty().withMessage('Title is required.'),

	body('slug')
		.trim()
		.notEmpty()
		.withMessage('Slug is required.')
		.matches(/^[a-z0-9-]+$/)
		.withMessage(
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),

	body('summary').trim().notEmpty().withMessage('Summary is required.'),

	body('content').trim().notEmpty().withMessage('Content is required.'),

	body('announcementNumber')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Announcement number must be a string.'),

	body('isPinned')
		.optional()
		.isBoolean()
		.withMessage('isPinned must be a boolean value.'),

	body('isPublished')
		.optional()
		.isBoolean()
		.withMessage('isPublished must be a boolean value.'),
]

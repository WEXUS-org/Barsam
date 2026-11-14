import { param, body, ValidationChain } from 'express-validator'

export const updateAnnouncementValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Announcement ID is required.')
		.isMongoId()
		.withMessage('Invalid announcement ID format.'),

	body('title')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Title cannot be empty.'),

	body('slug')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Slug cannot be empty.')
		.matches(/^[a-z0-9-]+$/)
		.withMessage(
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),

	body('summary')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Summary cannot be empty.'),

	body('content')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Content cannot be empty.'),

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

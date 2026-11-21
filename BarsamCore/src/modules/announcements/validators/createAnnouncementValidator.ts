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

	body('isPinned')
		.optional()
		.isBoolean()
		.withMessage('isPinned must be a boolean value.'),

	body('isPublished')
		.optional()
		.isBoolean()
		.withMessage('isPublished must be a boolean value.'),

	body('publishedAt')
		.optional({ nullable: true, checkFalsy: true })
		.isISO8601()
		.withMessage('publishedAt must be a valid ISO 8601 date string.')
		.toDate()
		.custom((val) => {
			if (val) {
				const todayTehran = new Date().toLocaleDateString('en-CA', {
					timeZone: 'Asia/Tehran',
				})
				const inputTehran = val.toLocaleDateString('en-CA', {
					timeZone: 'Asia/Tehran',
				})
				if (inputTehran > todayTehran) {
					throw new Error('Publication date cannot be in the future.')
				}
			}
			return true
		}),
]

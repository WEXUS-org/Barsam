import { body, ValidationChain } from 'express-validator'

export const createArticleValidator: ValidationChain[] = [
	body('title').trim().notEmpty().withMessage('Title is required.'),

	body('slug')
		.trim()
		.notEmpty()
		.withMessage('Slug is required.')
		.matches(/^[a-z0-9-]+$/)
		.withMessage(
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),

	body('excerpt').trim().notEmpty().withMessage('Excerpt is required.'),

	body('content').trim().notEmpty().withMessage('Content is required.'),

	body('coverImage')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Cover image must be a valid string URL or path.'),

	body('category')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Category must be a string.'),

	body('tags')
		.optional()
		.isArray()
		.withMessage('Tags must be an array of strings.'),

	body('tags.*')
		.optional()
		.trim()
		.isString()
		.withMessage('Each tag must be a string.'),

	body('readTimeMinutes')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Read time must be an integer greater than 0.'),

	body('isPublished')
		.optional()
		.isBoolean()
		.withMessage('isPublished must be a boolean value.'),
]

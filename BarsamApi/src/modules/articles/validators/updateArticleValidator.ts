import { param, body, ValidationChain } from 'express-validator'

export const updateArticleValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Article ID is required.')
		.isMongoId()
		.withMessage('Invalid article ID format.'),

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

	body('excerpt')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Excerpt cannot be empty.'),

	body('content')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Content cannot be empty.'),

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

import { query, ValidationChain } from 'express-validator'

export const getArticlesValidator: ValidationChain[] = [
	query('page')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Page must be a positive integer.')
		.toInt(),

	query('limit')
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage('Limit must be an integer between 1 and 100.')
		.toInt(),

	query('category')
		.optional({ checkFalsy: true })
		.trim()
		.isString()
		.withMessage('Category must be a string.'),

	query('tag')
		.optional({ checkFalsy: true })
		.trim()
		.isString()
		.withMessage('Tag must be a string.'),

	query('search')
		.optional({ checkFalsy: true })
		.trim()
		.isString()
		.withMessage('Search query must be a string.'),
]

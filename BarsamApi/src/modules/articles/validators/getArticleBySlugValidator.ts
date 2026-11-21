import { param, ValidationChain } from 'express-validator'

export const getArticleBySlugValidator: ValidationChain[] = [
	param('slug')
		.trim()
		.notEmpty()
		.withMessage('Article slug is required.')
		.isString()
		.withMessage('Article slug must be a string.'),
]

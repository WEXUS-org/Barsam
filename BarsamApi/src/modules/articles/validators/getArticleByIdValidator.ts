import { param, ValidationChain } from 'express-validator'

export const getArticleByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Article ID is required.')
		.isMongoId()
		.withMessage('Invalid article ID format.'),
]

import { body, ValidationChain } from 'express-validator'

export const createBannerValidator: ValidationChain[] = [
	body('imageUrl')
		.trim()
		.notEmpty()
		.withMessage('Image URL is required.')
		.isString()
		.withMessage('Image URL must be a valid string.'),

	body('title')
		.optional({ nullable: true })
		.isString()
		.trim()
		.withMessage('Title must be a valid string.'),

	body('subtitle')
		.optional({ nullable: true })
		.isString()
		.trim()
		.withMessage('Subtitle must be a valid string.'),

	body('linkUrl')
		.optional({ nullable: true })
		.isString()
		.trim()
		.withMessage('Link URL must be a valid string.'),

	body('order')
		.optional()
		.isInt({ min: 0 })
		.withMessage('Order must be a non-negative integer.')
		.toInt(),

	body('isActive')
		.optional()
		.isBoolean()
		.withMessage('isActive must be a boolean value.')
		.toBoolean(),
]

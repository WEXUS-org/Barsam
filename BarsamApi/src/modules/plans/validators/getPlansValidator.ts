import { query, ValidationChain } from 'express-validator'
import { PLAN_CATEGORIES } from '../plan.model'

export const getPlansValidator: ValidationChain[] = [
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
		.isIn(PLAN_CATEGORIES)
		.withMessage(`Category must be one of: ${PLAN_CATEGORIES.join(', ')}.`),

	query('isActive')
		.optional({ checkFalsy: true })
		.isBoolean()
		.withMessage('isActive must be a boolean value.')
		.toBoolean(),

	query('search')
		.optional({ checkFalsy: true })
		.trim()
		.isString()
		.withMessage('Search query must be a string.'),
]

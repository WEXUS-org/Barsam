import { body, ValidationChain } from 'express-validator'
import { PLAN_CATEGORIES, PLAN_ACCEPTANCE_STATUSES } from '../plan.model'

export const createPlanValidator: ValidationChain[] = [
	body('title').trim().notEmpty().withMessage('Title is required.'),

	body('slug')
		.trim()
		.notEmpty()
		.withMessage('Slug is required.')
		.matches(/^[a-z0-9-]+$/)
		.withMessage(
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),

	body('subtitle').trim().notEmpty().withMessage('Subtitle is required.'),

	body('category')
		.trim()
		.notEmpty()
		.withMessage('Category is required.')
		.isIn(PLAN_CATEGORIES)
		.withMessage(`Category must be one of: ${PLAN_CATEGORIES.join(', ')}.`),

	body('maxAmountTomans')
		.notEmpty()
		.withMessage('Max amount in Tomans is required.')
		.isNumeric()
		.withMessage('Max amount in Tomans must be a valid number.')
		.custom((val) => Number(val) >= 0)
		.withMessage('Max amount in Tomans cannot be negative.'),

	body('maxAmountText')
		.trim()
		.notEmpty()
		.withMessage('Max amount text is required.'),

	body('minRepaymentMonths')
		.customSanitizer((v) => (v === '' || v === null ? undefined : v))
		.optional({ values: 'undefined' })
		.isInt({ min: 1 })
		.withMessage('Min repayment months must be an integer greater than 0.'),

	body('maxRepaymentMonths')
		.customSanitizer((v) => (v === '' || v === null ? undefined : v))
		.optional({ values: 'undefined' })
		.isInt({ min: 1 })
		.withMessage('Max repayment months must be an integer greater than 0.'),

	body().custom((_, { req }) => {
		const hasMin =
			req.body.minRepaymentMonths !== undefined &&
			req.body.minRepaymentMonths !== null &&
			req.body.minRepaymentMonths !== ''
		const hasMax =
			req.body.maxRepaymentMonths !== undefined &&
			req.body.maxRepaymentMonths !== null &&
			req.body.maxRepaymentMonths !== ''

		if (!hasMin && !hasMax) {
			throw new Error(
				'At least one of minimum or maximum repayment months is required.',
			)
		}

		if (
			hasMin &&
			hasMax &&
			!isNaN(Number(req.body.minRepaymentMonths)) &&
			!isNaN(Number(req.body.maxRepaymentMonths)) &&
			Number(req.body.minRepaymentMonths) >
				Number(req.body.maxRepaymentMonths)
		) {
			throw new Error(
				'Minimum repayment months cannot be greater than maximum repayment months.',
			)
		}

		return true
	}),

	body('repaymentText')
		.trim()
		.notEmpty()
		.withMessage('Repayment text is required.'),

	body('acceptanceStatus')
		.optional()
		.trim()
		.isIn(PLAN_ACCEPTANCE_STATUSES)
		.withMessage(
			`Acceptance status must be one of: ${PLAN_ACCEPTANCE_STATUSES.join(', ')}.`,
		),

	body('acceptanceStatusText').optional().trim(),

	body('prepaymentText')
		.optional()
		.trim()
		.isString()
		.withMessage('Prepayment text must be a string.'),

	body('guaranteeText')
		.optional()
		.trim()
		.isString()
		.withMessage('Guarantee text must be a string.'),

	body('requiredDocuments')
		.optional()
		.isArray()
		.withMessage('Required documents must be an array of strings.'),

	body('requiredDocuments.*')
		.optional()
		.trim()
		.isString()
		.withMessage('Each document item must be a string.'),

	body('coverImage')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Cover image must be a valid string URL or path.'),

	body('icon')
		.optional({ nullable: true })
		.trim()
		.isString()
		.withMessage('Icon must be a valid string URL or path.'),

	body('priority')
		.optional()
		.isInt()
		.withMessage('Priority must be an integer.'),

	body('isActive')
		.optional()
		.isBoolean()
		.withMessage('isActive must be a boolean value.'),
]

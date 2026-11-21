import { param, body, ValidationChain } from 'express-validator'
import { PLAN_CATEGORIES, PLAN_ACCEPTANCE_STATUSES } from '../plan.model'

export const updatePlanValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Plan ID is required.')
		.isMongoId()
		.withMessage('Invalid plan ID format.'),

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

	body('subtitle')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Subtitle cannot be empty.'),

	body('category')
		.optional()
		.trim()
		.isIn(PLAN_CATEGORIES)
		.withMessage(`Category must be one of: ${PLAN_CATEGORIES.join(', ')}.`),

	body('maxAmountTomans')
		.optional()
		.isNumeric()
		.withMessage('Max amount in Tomans must be a valid number.')
		.custom((val) => Number(val) >= 0)
		.withMessage('Max amount in Tomans cannot be negative.'),

	body('maxAmountText')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Max amount text cannot be empty.'),

	body('minRepaymentMonths')
		.customSanitizer((v) => (v === '' ? null : v))
		.optional({ nullable: true })
		.isInt({ min: 1 })
		.withMessage('Min repayment months must be an integer greater than 0.'),

	body('maxRepaymentMonths')
		.customSanitizer((v) => (v === '' ? null : v))
		.optional({ nullable: true })
		.isInt({ min: 1 })
		.withMessage('Max repayment months must be an integer greater than 0.'),

	body().custom((_, { req }) => {
		const minProvided =
			req.body.minRepaymentMonths !== undefined &&
			req.body.minRepaymentMonths !== ''
		const maxProvided =
			req.body.maxRepaymentMonths !== undefined &&
			req.body.maxRepaymentMonths !== ''

		if (
			minProvided &&
			maxProvided &&
			req.body.minRepaymentMonths === null &&
			req.body.maxRepaymentMonths === null
		) {
			throw new Error(
				'At least one of minimum or maximum repayment months is required.',
			)
		}

		const hasMin = minProvided && req.body.minRepaymentMonths !== null
		const hasMax = maxProvided && req.body.maxRepaymentMonths !== null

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
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Repayment text cannot be empty.'),

	body('acceptanceStatus')
		.optional()
		.trim()
		.isIn(PLAN_ACCEPTANCE_STATUSES)
		.withMessage(
			`Acceptance status must be one of: ${PLAN_ACCEPTANCE_STATUSES.join(', ')}.`,
		),

	body('acceptanceStatusText')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Acceptance status text cannot be empty.'),

	body('prepaymentText')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Prepayment text cannot be empty.'),

	body('guaranteeText')
		.optional()
		.trim()
		.notEmpty()
		.withMessage('Guarantee text cannot be empty.'),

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

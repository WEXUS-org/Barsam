import { body, ValidationChain } from 'express-validator'

export const submitApplicationValidator: ValidationChain[] = [
	body('phone')
		.trim()
		.notEmpty()
		.withMessage('Field phone is required.')
		.isString()
		.withMessage('Field phone must be a string.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('code')
		.trim()
		.notEmpty()
		.withMessage('Field code is required.')
		.matches(/^\d{5}$/)
		.withMessage('Field code must be exactly 5 digits.'),

	body('applicantName')
		.trim()
		.notEmpty()
		.withMessage('Applicant name is required.')
		.isLength({ min: 2, max: 100 })
		.withMessage('Applicant name must be between 2 and 100 characters.'),

	body('nationalId')
		.optional({ nullable: true, checkFalsy: true })
		.trim()
		.matches(/^\d{10}$/)
		.withMessage('National ID must be exactly 10 digits.'),

	body('planId')
		.optional({ nullable: true, checkFalsy: true })
		.trim()
		.isMongoId()
		.withMessage('Invalid plan ID format.'),

	body('requestedAmount')
		.optional({ nullable: true, checkFalsy: true })
		.isNumeric()
		.withMessage('Requested amount must be a number.')
		.custom((val) => Number(val) > 0)
		.withMessage('Requested amount must be greater than zero.'),

	body('vehicleDetails')
		.optional({ nullable: true, checkFalsy: true })
		.trim()
		.isLength({ max: 300 })
		.withMessage('Vehicle details cannot exceed 300 characters.'),

	body('notes')
		.optional({ nullable: true, checkFalsy: true })
		.trim()
		.isLength({ max: 1000 })
		.withMessage('Notes cannot exceed 1000 characters.'),
]

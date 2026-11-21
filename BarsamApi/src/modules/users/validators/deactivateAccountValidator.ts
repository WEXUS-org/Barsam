import { body, ValidationChain } from 'express-validator'

export const deactivateAccountValidator: ValidationChain[] = [
	body('preAuthToken')
		.trim()
		.notEmpty()
		.withMessage('Field preAuthToken is required.')
		.isString()
		.withMessage('Field preAuthToken must be a string.')
		.isLength({ min: 32, max: 128 })
		.withMessage('Invalid preAuthToken format.'),
]

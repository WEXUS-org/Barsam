import { body, ValidationChain } from 'express-validator'

export const setPasswordValidator: ValidationChain[] = [
	body('password')
		.notEmpty()
		.withMessage('Field password is required.')
		.isString()
		.withMessage('Field password must be a string.')
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),
]

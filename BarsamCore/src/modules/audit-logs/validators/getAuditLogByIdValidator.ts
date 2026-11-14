import { param, ValidationChain } from 'express-validator'

export const getAuditLogByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Audit log ID is required.')
		.isMongoId()
		.withMessage('Invalid audit log ID format.'),
]

import { param, ValidationChain } from 'express-validator'

export const getAnnouncementByIdValidator: ValidationChain[] = [
	param('id')
		.trim()
		.notEmpty()
		.withMessage('Announcement ID is required.')
		.isMongoId()
		.withMessage('Invalid announcement ID format.'),
]

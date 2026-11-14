import { param, body, ValidationChain } from 'express-validator'

export const adminUpdateUserMetadataValidator: ValidationChain[] = [
	param('id').isMongoId().withMessage('Invalid user ID format.'),

	body('metaData')
		.notEmpty()
		.withMessage('Field metaData is required.')
		.isObject()
		.withMessage('Field metaData must be an object.'),
]

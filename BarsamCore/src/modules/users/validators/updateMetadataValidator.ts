import { body, ValidationChain } from 'express-validator'

export const updateMetadataValidator: ValidationChain[] = [
	body('metaData')
		.notEmpty()
		.withMessage('Field metaData is required.')
		.isObject()
		.withMessage('Field metaData must be an object.'),
]

import { param, ValidationChain } from 'express-validator'

export const getBannerByIdValidator: ValidationChain[] = [
	param('id').isMongoId().withMessage('Invalid banner ID format.'),
]

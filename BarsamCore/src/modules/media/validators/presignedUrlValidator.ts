import { body, ValidationChain } from 'express-validator'
import path from 'path'
import { env } from '../../../common/config/env'
import {
	ALLOWED_IMAGE_MIME_TYPES,
	ALLOWED_IMAGE_EXTENSIONS,
	ALLOWED_MEDIA_FOLDERS,
} from '../media.types'

const MAX_BYTES = env.MEDIA_MAX_FILE_SIZE_MB * 1024 * 1024

export const presignedUrlValidator: ValidationChain[] = [
	body('fileName')
		.trim()
		.notEmpty()
		.withMessage('Field fileName is required.')
		.isString()
		.withMessage('Field fileName must be a string.')
		.custom((value: string) => {
			const ext = path.extname(value).toLowerCase()
			if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext as any)) {
				throw new Error(
					`Invalid image extension '${ext}'. Allowed extensions: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`,
				)
			}
			return true
		}),

	body('fileType')
		.trim()
		.notEmpty()
		.withMessage('Field fileType is required.')
		.isString()
		.withMessage('Field fileType must be a string.')
		.isIn(ALLOWED_IMAGE_MIME_TYPES)
		.withMessage(
			`Invalid image MIME type. Only standard image formats are permitted: ${ALLOWED_IMAGE_MIME_TYPES.join(', ')}`,
		),

	body('fileSize')
		.notEmpty()
		.withMessage('Field fileSize is required.')
		.isInt({ min: 1, max: MAX_BYTES })
		.withMessage(
			`File size must be between 1 byte and ${env.MEDIA_MAX_FILE_SIZE_MB} MB (${MAX_BYTES} bytes).`,
		),

	body('folder')
		.optional({ nullable: true })
		.trim()
		.isIn(ALLOWED_MEDIA_FOLDERS)
		.withMessage(
			`Invalid folder. Allowed folders: ${ALLOWED_MEDIA_FOLDERS.join(', ')}`,
		),
]

export const deleteMediaValidator: ValidationChain[] = [
	body('key')
		.trim()
		.notEmpty()
		.withMessage('Field key is required.')
		.isString()
		.withMessage('Field key must be a string.'),
]

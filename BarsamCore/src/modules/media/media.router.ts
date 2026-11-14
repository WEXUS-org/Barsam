import { Router } from 'express'
import { mediaController } from './media.controller'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import {
	presignedUrlValidator,
	deleteMediaValidator,
} from './validators/presignedUrlValidator'
import { presignedDownloadUrlValidator } from './validators/presignedDownloadUrlValidator'

const router = Router()

/**
 * GET /api/v1/media/presigned-download-url
 * Generates an authenticated pre-signed GET URL to securely view private files
 */
router.get(
	'/presigned-download-url',
	requireAuth(['ADMIN', 'OPERATOR']),
	presignedDownloadUrlValidator,
	validationErrorhandler,
	mediaController.getPresignedDownloadUrl,
)

/**
 * POST /api/v1/media/presigned-url
 * Generates an authenticated pre-signed PUT URL to upload an image directly to MinIO
 */
router.post(
	'/presigned-url',
	requireAuth(['ADMIN', 'OPERATOR']),
	presignedUrlValidator,
	validationErrorhandler,
	mediaController.createPresignedUrl,
)

/**
 * DELETE /api/v1/media
 * Deletes a file from the MinIO storage bucket (Admin only)
 */
router.delete(
	'/',
	requireAuth(['ADMIN']),
	deleteMediaValidator,
	validationErrorhandler,
	mediaController.deleteMedia,
)

export const mediaRouter = router

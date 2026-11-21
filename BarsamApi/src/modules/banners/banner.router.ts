import { Router } from 'express'
import { bannerController } from './banner.controller'
import { createBannerValidator } from './validators/createBannerValidator'
import { updateBannerValidator } from './validators/updateBannerValidator'
import { getBannerByIdValidator } from './validators/getBannerByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public endpoint for active hero banners
router.get('/', bannerController.getActiveBanners)

// Admin management endpoints
router.get(
	'/admin/all',
	requireAuth(['ADMIN', 'OPERATOR']),
	bannerController.getAllBanners,
)

router.get(
	'/admin/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getBannerByIdValidator,
	validationErrorhandler,
	bannerController.getBannerById,
)

router.post(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	createBannerValidator,
	validationErrorhandler,
	bannerController.createBanner,
)

router.patch(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	updateBannerValidator,
	validationErrorhandler,
	bannerController.updateBanner,
)

router.delete(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getBannerByIdValidator,
	validationErrorhandler,
	bannerController.deleteBanner,
)

export const bannerRouter = router

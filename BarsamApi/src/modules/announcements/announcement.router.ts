import { Router } from 'express'
import { announcementController } from './announcement.controller'
import { createAnnouncementValidator } from './validators/createAnnouncementValidator'
import { updateAnnouncementValidator } from './validators/updateAnnouncementValidator'
import { getAnnouncementsValidator } from './validators/getAnnouncementsValidator'
import { getAnnouncementBySlugValidator } from './validators/getAnnouncementBySlugValidator'
import { getAnnouncementByIdValidator } from './validators/getAnnouncementByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public Announcements
router.get(
	'/',
	getAnnouncementsValidator,
	validationErrorhandler,
	announcementController.getPublishedAnnouncements,
)

// Admin Management
router.get(
	'/admin/all',
	requireAuth(['ADMIN', 'OPERATOR']),
	getAnnouncementsValidator,
	validationErrorhandler,
	announcementController.getAdminAnnouncements,
)

router.get(
	'/admin/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getAnnouncementByIdValidator,
	validationErrorhandler,
	announcementController.getAnnouncementById,
)

// Public Single Announcement by Slug
router.get(
	'/:slug',
	getAnnouncementBySlugValidator,
	validationErrorhandler,
	announcementController.getAnnouncementBySlug,
)

router.post(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	createAnnouncementValidator,
	validationErrorhandler,
	announcementController.createAnnouncement,
)

router.patch(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	updateAnnouncementValidator,
	validationErrorhandler,
	announcementController.updateAnnouncement,
)

router.delete(
	'/:id',
	requireAuth(['ADMIN']),
	getAnnouncementByIdValidator,
	validationErrorhandler,
	announcementController.deleteAnnouncement,
)

export const announcementRouter = router

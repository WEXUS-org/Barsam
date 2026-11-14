import { Router } from 'express'
import { articleController } from './article.controller'
import { createArticleValidator } from './validators/createArticleValidator'
import { updateArticleValidator } from './validators/updateArticleValidator'
import { getArticlesValidator } from './validators/getArticlesValidator'
import { getArticleBySlugValidator } from './validators/getArticleBySlugValidator'
import { getArticleByIdValidator } from './validators/getArticleByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public Published Articles
router.get(
	'/',
	getArticlesValidator,
	validationErrorhandler,
	articleController.getPublishedArticles,
)

// Admin Management
router.get(
	'/admin/all',
	requireAuth(['ADMIN', 'OPERATOR']),
	getArticlesValidator,
	validationErrorhandler,
	articleController.getAdminArticles,
)

router.get(
	'/admin/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getArticleByIdValidator,
	validationErrorhandler,
	articleController.getArticleById,
)

// Public Single Article by Slug
router.get(
	'/:slug',
	getArticleBySlugValidator,
	validationErrorhandler,
	articleController.getArticleBySlug,
)

router.post(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	createArticleValidator,
	validationErrorhandler,
	articleController.createArticle,
)

router.patch(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	updateArticleValidator,
	validationErrorhandler,
	articleController.updateArticle,
)

router.delete(
	'/:id',
	requireAuth(['ADMIN']),
	getArticleByIdValidator,
	validationErrorhandler,
	articleController.deleteArticle,
)

export const articleRouter = router

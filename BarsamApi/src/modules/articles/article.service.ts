import { FilterQuery, Types, isValidObjectId } from 'mongoose'
import { ArticleModel, IArticle } from './article.model'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { escapeRegex } from '../../common/tools/string.util'
import { logger } from '../../common/tools/logger'
import { auditLogService } from '../audit-logs/audit-log.service'

export interface CreateArticleDto {
	title: string
	slug: string
	excerpt: string
	content: string
	coverImage?: string | null
	category?: string | null
	tags?: string[]
	readTimeMinutes?: number
	isPublished?: boolean
}

export interface UpdateArticleDto {
	title?: string
	slug?: string
	excerpt?: string
	content?: string
	coverImage?: string | null
	category?: string | null
	tags?: string[]
	readTimeMinutes?: number
	isPublished?: boolean
}

export interface GetArticlesFilterDto {
	category?: string
	tag?: string
	search?: string
	isPublished?: boolean
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedArticlesResult {
	articles: IArticle[]
	total: number
	page: number
	totalPages: number
}

export class ArticleService {
	async getPublishedArticles(
		filter: GetArticlesFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedArticlesResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IArticle> = { isPublished: true }

		if (filter.category) {
			query.category = filter.category
		}

		if (filter.tag) {
			query.tags = filter.tag
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ title: searchRegex },
				{ excerpt: searchRegex },
				{ slug: searchRegex },
			]
		}

		const [articles, total] = await Promise.all([
			ArticleModel.find(query)
				.populate('author', 'name email role')
				.sort({ publishedAt: -1, createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			ArticleModel.countDocuments(query).exec(),
		])

		return {
			articles,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getArticleBySlug(slug: string): Promise<IArticle> {
		const normalizedSlug = slug.toLowerCase().trim()
		const article = await ArticleModel.findOneAndUpdate(
			{ slug: normalizedSlug, isPublished: true },
			{ $inc: { viewsCount: 1 } },
			{ new: true, runValidators: true },
		)
			.populate('author', 'name email role')
			.exec()

		if (!article) {
			throw new CustomError(404, 'Article not found.')
		}

		return article
	}

	async createArticle(
		dto: CreateArticleDto,
		authorId: string,
		ip: string,
		userAgent: string,
	): Promise<IArticle> {
		const slug = dto.slug.toLowerCase().trim()
		const existing = await ArticleModel.exists({ slug })
		if (existing) {
			throw new CustomError(
				409,
				`An article with slug '${slug}' already exists.`,
			)
		}

		const isPublished = Boolean(dto.isPublished)
		const publishedAt = isPublished ? new Date() : null

		const article = await ArticleModel.create({
			title: dto.title,
			slug,
			excerpt: dto.excerpt,
			content: dto.content,
			coverImage: dto.coverImage ?? null,
			category: dto.category ?? null,
			author: new Types.ObjectId(authorId),
			tags: dto.tags || [],
			readTimeMinutes: dto.readTimeMinutes
				? Number(dto.readTimeMinutes)
				: 1,
			viewsCount: 0,
			isPublished,
			publishedAt,
		})

		await auditLogService.logEvent({
			userId: authorId,
			action: 'ARTICLE_CREATED',
			ip,
			userAgent,
			metadata: {
				articleId: article._id.toString(),
				slug: article.slug,
				title: article.title,
			},
		})

		logger.info('Article created successfully', 'ArticleService', {
			articleId: article._id.toString(),
			slug: article.slug,
		})

		return article
	}

	async updateArticle(
		id: string,
		dto: UpdateArticleDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IArticle> {
		if (dto.slug) {
			const slug = dto.slug.toLowerCase().trim()
			const slugConflict = await ArticleModel.findOne({
				slug,
				_id: { $ne: id },
			})
			if (slugConflict) {
				throw new CustomError(
					409,
					`An article with slug '${slug}' already exists.`,
				)
			}
		}

		let publishedAt: Date | undefined = undefined
		if (dto.isPublished !== undefined) {
			if (dto.isPublished) {
				const existing = await ArticleModel.findById(id).exec()
				if (existing && !existing.publishedAt) {
					publishedAt = new Date()
				}
			}
		}

		const payload = cleanPayload({
			title: dto.title,
			slug: dto.slug?.toLowerCase().trim(),
			excerpt: dto.excerpt,
			content: dto.content,
			coverImage: dto.coverImage,
			category: dto.category,
			tags: dto.tags,
			readTimeMinutes:
				dto.readTimeMinutes !== undefined
					? Number(dto.readTimeMinutes)
					: undefined,
			isPublished: dto.isPublished,
			publishedAt,
		})

		const article = await ArticleModel.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		)

		if (!article) {
			throw new CustomError(404, 'Article not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'ARTICLE_UPDATED',
			ip,
			userAgent,
			metadata: {
				articleId: id,
				updatedFields: Object.keys(payload),
			},
		})

		logger.info('Article updated successfully', 'ArticleService', {
			articleId: id,
			updatedFields: Object.keys(payload),
		})

		return article
	}

	async deleteArticle(
		id: string,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<{ id: string }> {
		const article = await ArticleModel.findByIdAndDelete(id)
		if (!article) {
			throw new CustomError(404, 'Article not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'ARTICLE_DELETED',
			ip,
			userAgent,
			metadata: {
				articleId: id,
				slug: article.slug,
			},
		})

		logger.info('Article deleted successfully', 'ArticleService', {
			articleId: id,
		})

		return { id }
	}

	async getAdminArticles(
		filter: GetArticlesFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedArticlesResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IArticle> = {}

		if (filter.isPublished !== undefined) {
			query.isPublished = filter.isPublished
		}

		if (filter.category) {
			query.category = filter.category
		}

		if (filter.tag) {
			query.tags = filter.tag
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ title: searchRegex },
				{ excerpt: searchRegex },
				{ slug: searchRegex },
			]
		}

		const [articles, total] = await Promise.all([
			ArticleModel.find(query)
				.populate('author', 'name email role')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			ArticleModel.countDocuments(query).exec(),
		])

		return {
			articles,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getArticleById(id: string): Promise<IArticle> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid article ID format.')
		}

		const article = await ArticleModel.findById(id)
			.populate('author', 'name email role')
			.exec()

		if (!article) {
			throw new CustomError(404, 'Article not found.')
		}

		return article
	}
}

export const articleService = new ArticleService()

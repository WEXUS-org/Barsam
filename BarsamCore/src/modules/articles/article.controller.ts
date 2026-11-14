import { Request, Response, NextFunction } from 'express'
import { articleService } from './article.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class ArticleController {
	getPublishedArticles = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, category, tag, search } = req.query
			const result = await articleService.getPublishedArticles(
				{
					category: category as string,
					tag: tag as string,
					search: search as string,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Published articles retrieved successfully.',
				data: result.articles,
				meta: {
					total: result.total,
					page: result.page,
					totalPages: result.totalPages,
				},
			})
		} catch (error) {
			next(error)
		}
	}

	getArticleBySlug = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { slug } = req.params
			const article = await articleService.getArticleBySlug(slug)

			sendResponse(res, {
				statusCode: 200,
				message: 'Article retrieved successfully.',
				data: article,
			})
		} catch (error) {
			next(error)
		}
	}

	getAdminArticles = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, category, tag, search, isPublished } =
				req.query
			const result = await articleService.getAdminArticles(
				{
					category: category as string,
					tag: tag as string,
					search: search as string,
					isPublished:
						isPublished !== undefined
							? isPublished === 'true'
							: undefined,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Admin articles retrieved successfully.',
				data: result.articles,
				meta: {
					total: result.total,
					page: result.page,
					totalPages: result.totalPages,
				},
			})
		} catch (error) {
			next(error)
		}
	}

	getArticleById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const article = await articleService.getArticleById(id)

			sendResponse(res, {
				statusCode: 200,
				message: 'Article retrieved successfully.',
				data: article,
			})
		} catch (error) {
			next(error)
		}
	}

	createArticle = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const clientContext = extractClientContext(req)
			const article = await articleService.createArticle(
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Article created successfully.',
				data: article,
			})
		} catch (error) {
			next(error)
		}
	}

	updateArticle = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const { id } = req.params
			const clientContext = extractClientContext(req)
			const article = await articleService.updateArticle(
				id,
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Article updated successfully.',
				data: article,
			})
		} catch (error) {
			next(error)
		}
	}

	deleteArticle = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const { id } = req.params
			const clientContext = extractClientContext(req)
			const result = await articleService.deleteArticle(
				id,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Article deleted successfully.',
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const articleController = new ArticleController()

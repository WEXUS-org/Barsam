import { Request, Response, NextFunction } from 'express'
import { announcementService } from './announcement.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class AnnouncementController {
	getPublishedAnnouncements = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, isPinned, search } = req.query
			const result = await announcementService.getPublishedAnnouncements(
				{
					isPinned:
						isPinned !== undefined
							? isPinned === 'true'
							: undefined,
					search: search as string,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Published announcements retrieved successfully.',
				data: result.announcements,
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

	getAnnouncementBySlug = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { slug } = req.params
			const announcement =
				await announcementService.getAnnouncementBySlug(slug)

			sendResponse(res, {
				statusCode: 200,
				message: 'Announcement retrieved successfully.',
				data: announcement,
			})
		} catch (error) {
			next(error)
		}
	}

	getAdminAnnouncements = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, isPinned, isPublished, search } = req.query
			const result = await announcementService.getAdminAnnouncements(
				{
					isPinned:
						isPinned !== undefined
							? isPinned === 'true'
							: undefined,
					isPublished:
						isPublished !== undefined
							? isPublished === 'true'
							: undefined,
					search: search as string,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Admin announcements retrieved successfully.',
				data: result.announcements,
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

	getAnnouncementById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const announcement =
				await announcementService.getAnnouncementById(id)

			sendResponse(res, {
				statusCode: 200,
				message: 'Announcement retrieved successfully.',
				data: announcement,
			})
		} catch (error) {
			next(error)
		}
	}

	createAnnouncement = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const clientContext = extractClientContext(req)
			const announcement = await announcementService.createAnnouncement(
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Announcement created successfully.',
				data: announcement,
			})
		} catch (error) {
			next(error)
		}
	}

	updateAnnouncement = async (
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
			const announcement = await announcementService.updateAnnouncement(
				id,
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Announcement updated successfully.',
				data: announcement,
			})
		} catch (error) {
			next(error)
		}
	}

	deleteAnnouncement = async (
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
			const result = await announcementService.deleteAnnouncement(
				id,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Announcement deleted successfully.',
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const announcementController = new AnnouncementController()

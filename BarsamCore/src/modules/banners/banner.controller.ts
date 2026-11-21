import { Request, Response, NextFunction } from 'express'
import { bannerService } from './banner.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class BannerController {
	getActiveBanners = async (
		_req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const banners = await bannerService.getActiveBanners()
			sendResponse(res, {
				statusCode: 200,
				message: 'Active hero banners retrieved successfully.',
				data: banners,
			})
		} catch (error) {
			next(error)
		}
	}

	getAllBanners = async (
		_req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const result = await bannerService.getAllBanners()
			sendResponse(res, {
				statusCode: 200,
				message: 'All hero banners retrieved successfully.',
				data: result.banners,
				meta: {
					total: result.total,
					maxAllowed: result.maxAllowed,
				},
			})
		} catch (error) {
			next(error)
		}
	}

	getBannerById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const banner = await bannerService.getBannerById(id)
			sendResponse(res, {
				statusCode: 200,
				message: 'Hero banner retrieved successfully.',
				data: banner,
			})
		} catch (error) {
			next(error)
		}
	}

	createBanner = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const clientContext = extractClientContext(req)
			const banner = await bannerService.createBanner(
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Hero banner created successfully.',
				data: banner,
			})
		} catch (error) {
			next(error)
		}
	}

	updateBanner = async (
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
			const banner = await bannerService.updateBanner(
				id,
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Hero banner updated successfully.',
				data: banner,
			})
		} catch (error) {
			next(error)
		}
	}

	deleteBanner = async (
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
			await bannerService.deleteBanner(
				id,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Hero banner deleted successfully.',
			})
		} catch (error) {
			next(error)
		}
	}
}

export const bannerController = new BannerController()

import { Request, Response, NextFunction } from 'express'
import { mediaService, MediaService } from './media.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'

export class MediaController {
	constructor(private readonly service: MediaService = mediaService) {}

	createPresignedUrl = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const userId = req.userId || req.user?._id?.toString()
			const result = await this.service.generatePresignedUploadUrl(
				req.body,
				userId,
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
				message: 'Presigned upload URL generated successfully.',
			})
		} catch (error) {
			next(error)
		}
	}

	getPresignedDownloadUrl = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const userId = req.userId || req.user?._id?.toString()
			const key = req.query.key as string
			const result = await this.service.generatePresignedDownloadUrl(
				key,
				userId,
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
				message: 'Presigned download URL generated successfully.',
			})
		} catch (error) {
			next(error)
		}
	}

	deleteMedia = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const userId = req.userId || req.user?._id?.toString()
			const { key } = req.body
			await this.service.deleteMedia(key, userId)

			sendResponse(res, {
				statusCode: 200,
				message: 'Media deleted successfully.',
			})
		} catch (error) {
			next(error)
		}
	}
}

export const mediaController = new MediaController()

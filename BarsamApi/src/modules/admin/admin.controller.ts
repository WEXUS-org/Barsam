import { Request, Response, NextFunction } from 'express'
import { adminService, AdminService } from './admin.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientIp } from '../../common/tools/session.helper'

export class AdminController {
	constructor(private readonly service: AdminService = adminService) {}

	passwordReset = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { preAuthToken, password } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.resetAdminPassword(
				{ preAuthToken, password },
				{ ip, userAgent },
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	createOperator = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.createOperator(req.body, {
				ip,
				userAgent,
				adminId: req.userId,
			})

			sendResponse(res, {
				statusCode: 201,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	updateOperator = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.updateOperator(id, req.body, {
				ip,
				userAgent,
				adminId: req.userId,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const adminController = new AdminController()

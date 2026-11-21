import { Request, Response, NextFunction } from 'express'
import { auditLogService, AuditLogService } from './audit-log.service'
import { AuditLogAction } from './audit-log.model'
import { sendResponse } from '../../common/interceptors/response.interceptor'

export class AuditLogController {
	constructor(private readonly service: AuditLogService = auditLogService) {}

	getAuditLogs = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { action, userId, startDate, endDate, page, limit } =
				req.query

			const filter = {
				...(action && { action: action as AuditLogAction }),
				...(userId && { userId: String(userId) }),
				...(startDate && { startDate: startDate as unknown as Date }),
				...(endDate && { endDate: endDate as unknown as Date }),
			}

			const pagination = {
				...(page && { page: Number(page) }),
				...(limit && { limit: Number(limit) }),
			}

			const result = await this.service.getAuditLogs(filter, pagination)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getAuditLogById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const result = await this.service.getAuditLogById(id)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const auditLogController = new AuditLogController()

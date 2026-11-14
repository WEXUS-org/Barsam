import { Request, Response, NextFunction } from 'express'
import { smsService, SmsService } from './sms.service'
import { SmsStatusType } from './sms.model'
import { sendResponse } from '../../common/interceptors/response.interceptor'

export class SmsController {
	constructor(private readonly service: SmsService = smsService) {}

	sendSingleSms = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { provider, mobile, templateId, parameters } = req.body

			const result = await this.service.sendSingleSms({
				provider,
				mobile,
				templateId,
				parameters,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getLogs = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { provider, mobile, status, page, limit } = req.query

			const filter = {
				...(provider && { provider: String(provider) }),
				...(mobile && { mobile: String(mobile) }),
				...(status && { status: String(status) as SmsStatusType }),
			}

			const pagination = {
				...(page && { page: Number(page) }),
				...(limit && { limit: Number(limit) }),
			}

			const result = await this.service.getLogs(filter, pagination)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getLogById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const result = await this.service.getLogById(id)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const smsController = new SmsController()

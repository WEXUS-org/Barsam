import { FilterQuery, isValidObjectId } from 'mongoose'
import { SmsLogModel, ISmsLog, SmsStatusType } from './sms.model'
import { ISmsParameter } from '../../common/adapters/smsProvider.interface'
import { SmsProviderFactory } from '../../common/adapters/smsProvider.factory'
import { CustomError } from '../../common/exceptions/customError'
import { GatewayError } from '../../common/exceptions/gatewayError'
import { logger } from '../../common/tools/logger'

export interface SendSingleSmsDto {
	provider: string
	mobile: string
	templateId: number
	parameters: ISmsParameter[]
}

export interface GetLogsFilterDto {
	provider?: string
	mobile?: string
	status?: SmsStatusType
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedLogsResult {
	logs: ISmsLog[]
	total: number
	page: number
	totalPages: number
}

export class SmsService {
	async sendSingleSms(dto: SendSingleSmsDto): Promise<ISmsLog> {
		const { provider, mobile, templateId, parameters } = dto

		const providerAdapter = SmsProviderFactory.getProvider(provider)

		// Mask OTP and parameter values so sensitive codes are never persisted in the database
		const maskedParameters = parameters.map((param) => ({
			name: param.name,
			value: '***',
		}))

		const smsLog = await SmsLogModel.create({
			provider,
			mobile,
			templateId,
			parameters: maskedParameters,
			status: 'PENDING',
		})

		const startTime = Date.now()

		try {
			const response = await providerAdapter.sendVerifyOtp(
				mobile,
				templateId,
				parameters,
			)
			const executionTimeMs = Date.now() - startTime

			const updatedLog = await SmsLogModel.findByIdAndUpdate(
				smsLog._id,
				{
					$set: {
						status: 'SENT',
						providerResponse: response,
						executionTimeMs,
					},
				},
				{ new: true, runValidators: true },
			).exec()

			logger.info('SMS dispatched successfully', 'SmsService', {
				logId: smsLog._id,
				mobile,
				provider,
				executionTimeMs,
			})

			return updatedLog || smsLog
		} catch (error) {
			const executionTimeMs = Date.now() - startTime
			const errorMsg =
				error instanceof Error ? error.message : String(error)

			const providerResponse =
				error instanceof GatewayError
					? error.rawResponse || error.gatewayPayload
					: undefined

			await SmsLogModel.findByIdAndUpdate(
				smsLog._id,
				{
					$set: {
						status: 'FAILED',
						errorMessage: errorMsg,
						executionTimeMs,
						...(providerResponse !== undefined && {
							providerResponse,
						}),
					},
				},
				{ new: true, runValidators: true },
			).exec()

			logger.error('SMS dispatch failed', 'SmsService', {
				logId: smsLog._id,
				mobile,
				provider,
				error: errorMsg,
				executionTimeMs,
			})

			if (error instanceof CustomError) {
				throw error
			}

			throw new GatewayError(
				'Failed to communicate with SMS provider gateway.',
				{
					statusCode: 502,
				},
			)
		}
	}

	async getLogs(
		filter: GetLogsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedLogsResult> {
		const page = Math.max(1, Number(pagination.page) || 1)
		const limit = Math.max(1, Math.min(100, Number(pagination.limit) || 10))
		const skip = (page - 1) * limit

		const query: FilterQuery<ISmsLog> = {}

		if (filter.provider) {
			query.provider = filter.provider
		}

		if (filter.mobile) {
			query.mobile = filter.mobile
		}

		if (filter.status) {
			query.status = filter.status
		}

		const [logs, total] = await Promise.all([
			SmsLogModel.find(query)
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			SmsLogModel.countDocuments(query).exec(),
		])

		const totalPages = Math.ceil(total / limit) || 1

		return {
			logs,
			total,
			page,
			totalPages,
		}
	}

	async getLogById(id: string): Promise<ISmsLog> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid log ID format.')
		}

		const log = await SmsLogModel.findById(id).exec()
		if (!log) {
			throw new CustomError(404, 'SMS log not found.')
		}

		return log
	}
}

export const smsService = new SmsService()

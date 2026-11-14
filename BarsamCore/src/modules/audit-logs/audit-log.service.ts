import { FilterQuery, isValidObjectId, Types } from 'mongoose'
import { AuditLogModel, IAuditLog, AuditLogAction } from './audit-log.model'
import { CustomError } from '../../common/exceptions/customError'
import { logger } from '../../common/tools/logger'

export interface CreateAuditLogDto {
	userId: string | Types.ObjectId
	action: AuditLogAction
	ip: string
	userAgent: string
	metadata?: Record<string, unknown> | null
}

export interface GetAuditLogsFilterDto {
	action?: AuditLogAction
	userId?: string
	startDate?: Date
	endDate?: Date
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedAuditLogsResult {
	logs: IAuditLog[]
	total: number
	page: number
	totalPages: number
}

export class AuditLogService {
	/**
	 * Safely persists an audit log entry.
	 * Errors during logging are caught and reported via logger to avoid
	 * breaking caller operations.
	 */
	async logEvent(data: CreateAuditLogDto): Promise<void> {
		try {
			await AuditLogModel.create({
				userId:
					typeof data.userId === 'string'
						? new Types.ObjectId(data.userId)
						: data.userId,
				action: data.action,
				ip: data.ip,
				userAgent: data.userAgent,
				metadata: data.metadata || null,
			})

			logger.info('Audit log recorded', 'AuditLogService', {
				userId: String(data.userId),
				action: data.action,
			})
		} catch (error) {
			logger.error('Failed to record audit log', 'AuditLogService', {
				error: error instanceof Error ? error.message : String(error),
				userId: String(data.userId),
				action: data.action,
			})
		}
	}

	async getAuditLogs(
		filter: GetAuditLogsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedAuditLogsResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IAuditLog> = {}

		if (filter.action) {
			query.action = filter.action
		}

		if (filter.userId) {
			if (!isValidObjectId(filter.userId)) {
				throw new CustomError(422, 'Invalid userId format.')
			}
			query.userId = new Types.ObjectId(filter.userId)
		}

		if (filter.startDate || filter.endDate) {
			query.createdAt = {}
			if (filter.startDate) {
				query.createdAt.$gte = filter.startDate
			}
			if (filter.endDate) {
				query.createdAt.$lte = filter.endDate
			}
		}

		const [logs, total] = await Promise.all([
			AuditLogModel.find(query)
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			AuditLogModel.countDocuments(query).exec(),
		])

		logger.info('Fetched audit logs', 'AuditLogService', {
			filter,
			page,
			limit,
			total,
		})

		return {
			logs,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getAuditLogById(id: string): Promise<IAuditLog> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid audit log ID format.')
		}

		const log = await AuditLogModel.findById(id).exec()
		if (!log) {
			throw new CustomError(404, 'Audit log not found.')
		}

		return log
	}
}

export const auditLogService = new AuditLogService()

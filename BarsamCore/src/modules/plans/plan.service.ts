import { FilterQuery, isValidObjectId } from 'mongoose'
import {
	PlanModel,
	IPlan,
	PlanCategory,
	PlanAcceptanceStatus,
	PLAN_ACCEPTANCE_STATUS_TEXT_MAP,
} from './plan.model'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { escapeRegex } from '../../common/tools/string.util'
import { logger } from '../../common/tools/logger'
import { auditLogService } from '../audit-logs/audit-log.service'

export interface CreatePlanDto {
	title: string
	slug: string
	subtitle: string
	category: PlanCategory
	maxAmountTomans: number
	maxAmountText: string
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText: string
	acceptanceStatus?: PlanAcceptanceStatus
	acceptanceStatusText?: string
	prepaymentText: string
	guaranteeText: string
	requiredDocuments?: string[]
	coverImage?: string | null
	icon?: string | null
	priority?: number
	isActive?: boolean
}

export interface UpdatePlanDto {
	title?: string
	slug?: string
	subtitle?: string
	category?: PlanCategory
	maxAmountTomans?: number
	maxAmountText?: string
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText?: string
	acceptanceStatus?: PlanAcceptanceStatus
	acceptanceStatusText?: string
	prepaymentText?: string
	guaranteeText?: string
	requiredDocuments?: string[]
	coverImage?: string | null
	icon?: string | null
	priority?: number
	isActive?: boolean
}

export interface GetPlansFilterDto {
	category?: PlanCategory
	isActive?: boolean
	search?: string
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedPlansResult {
	plans: IPlan[]
	total: number
	page: number
	totalPages: number
}

export class PlanService {
	async createPlan(
		dto: CreatePlanDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IPlan> {
		const slug = dto.slug.toLowerCase().trim()
		const existingPlan = await PlanModel.exists({ slug })
		if (existingPlan) {
			throw new CustomError(
				409,
				`A leasing plan with slug '${slug}' already exists.`,
			)
		}

		const minMonths =
			dto.minRepaymentMonths !== undefined &&
			dto.minRepaymentMonths !== null
				? Number(dto.minRepaymentMonths)
				: null
		const maxMonths =
			dto.maxRepaymentMonths !== undefined &&
			dto.maxRepaymentMonths !== null
				? Number(dto.maxRepaymentMonths)
				: null

		if (!minMonths && !maxMonths) {
			throw new CustomError(
				422,
				'At least one of minimum or maximum repayment months is required.',
			)
		}

		if (minMonths != null && maxMonths != null && minMonths > maxMonths) {
			throw new CustomError(
				422,
				'Minimum repayment months cannot be greater than maximum repayment months.',
			)
		}

		const acceptanceStatus = dto.acceptanceStatus || 'ACCEPTING'
		const acceptanceStatusText =
			dto.acceptanceStatusText ||
			PLAN_ACCEPTANCE_STATUS_TEXT_MAP[acceptanceStatus]

		const plan = await PlanModel.create({
			title: dto.title,
			slug,
			subtitle: dto.subtitle,
			category: dto.category,
			maxAmountTomans: Number(dto.maxAmountTomans),
			maxAmountText: dto.maxAmountText,
			minRepaymentMonths: minMonths,
			maxRepaymentMonths: maxMonths,
			repaymentText: dto.repaymentText,
			acceptanceStatus,
			acceptanceStatusText,
			prepaymentText: dto.prepaymentText || 'مطابق ضوابط اعتبارسنجی',
			guaranteeText: dto.guaranteeText || 'مطابق ضوابط اعتبارسنجی',
			requiredDocuments: dto.requiredDocuments || [],
			coverImage: dto.coverImage ?? null,
			icon: dto.icon ?? null,
			priority: dto.priority !== undefined ? Number(dto.priority) : 0,
			isActive: dto.isActive !== undefined ? Boolean(dto.isActive) : true,
		})

		await auditLogService.logEvent({
			userId: adminId,
			action: 'PLAN_CREATED',
			ip,
			userAgent,
			metadata: {
				planId: plan._id.toString(),
				slug: plan.slug,
				title: plan.title,
			},
		})

		logger.info('Plan created successfully', 'PlanService', {
			planId: plan._id.toString(),
			slug: plan.slug,
		})

		return plan
	}

	async updatePlan(
		id: string,
		dto: UpdatePlanDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IPlan> {
		const existingPlan = await PlanModel.findById(id)
		if (!existingPlan) {
			throw new CustomError(404, 'Leasing plan not found.')
		}

		if (dto.slug) {
			const slug = dto.slug.toLowerCase().trim()
			const slugConflict = await PlanModel.findOne({
				slug,
				_id: { $ne: id },
			})
			if (slugConflict) {
				throw new CustomError(
					409,
					`A leasing plan with slug '${slug}' already exists.`,
				)
			}
		}

		const targetMin =
			dto.minRepaymentMonths !== undefined
				? dto.minRepaymentMonths === null
					? null
					: Number(dto.minRepaymentMonths)
				: existingPlan.minRepaymentMonths
		const targetMax =
			dto.maxRepaymentMonths !== undefined
				? dto.maxRepaymentMonths === null
					? null
					: Number(dto.maxRepaymentMonths)
				: existingPlan.maxRepaymentMonths

		if (!targetMin && !targetMax) {
			throw new CustomError(
				422,
				'At least one of minimum or maximum repayment months is required.',
			)
		}

		if (targetMin != null && targetMax != null && targetMin > targetMax) {
			throw new CustomError(
				422,
				'Minimum repayment months cannot be greater than maximum repayment months.',
			)
		}

		const acceptanceStatus = dto.acceptanceStatus
		let acceptanceStatusText = dto.acceptanceStatusText
		if (acceptanceStatus && !acceptanceStatusText) {
			acceptanceStatusText =
				PLAN_ACCEPTANCE_STATUS_TEXT_MAP[acceptanceStatus]
		}

		const prepaymentText =
			dto.prepaymentText !== undefined
				? dto.prepaymentText.trim()
				: existingPlan.prepaymentText || 'مطابق ضوابط اعتبارسنجی'

		const guaranteeText =
			dto.guaranteeText !== undefined
				? dto.guaranteeText.trim()
				: existingPlan.guaranteeText || 'مطابق ضوابط اعتبارسنجی'

		const payload = cleanPayload({
			title: dto.title,
			slug: dto.slug?.toLowerCase().trim(),
			subtitle: dto.subtitle,
			category: dto.category,
			maxAmountTomans:
				dto.maxAmountTomans !== undefined
					? Number(dto.maxAmountTomans)
					: undefined,
			maxAmountText: dto.maxAmountText,
			minRepaymentMonths:
				dto.minRepaymentMonths !== undefined
					? dto.minRepaymentMonths === null
						? null
						: Number(dto.minRepaymentMonths)
					: undefined,
			maxRepaymentMonths:
				dto.maxRepaymentMonths !== undefined
					? dto.maxRepaymentMonths === null
						? null
						: Number(dto.maxRepaymentMonths)
					: undefined,
			repaymentText: dto.repaymentText,
			acceptanceStatus,
			acceptanceStatusText,
			prepaymentText,
			guaranteeText,
			requiredDocuments: dto.requiredDocuments,
			coverImage: dto.coverImage,
			icon: dto.icon,
			priority:
				dto.priority !== undefined ? Number(dto.priority) : undefined,
			isActive:
				dto.isActive !== undefined ? Boolean(dto.isActive) : undefined,
		})

		const plan = await PlanModel.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		)

		if (!plan) {
			throw new CustomError(404, 'Leasing plan not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'PLAN_UPDATED',
			ip,
			userAgent,
			metadata: {
				planId: plan._id.toString(),
				updatedFields: Object.keys(payload),
			},
		})

		logger.info('Plan updated successfully', 'PlanService', {
			planId: plan._id.toString(),
			updatedFields: Object.keys(payload),
		})

		return plan
	}

	async deletePlan(
		id: string,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<{ id: string }> {
		const plan = await PlanModel.findByIdAndDelete(id)
		if (!plan) {
			throw new CustomError(404, 'Leasing plan not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'PLAN_DELETED',
			ip,
			userAgent,
			metadata: {
				planId: id,
				slug: plan.slug,
				title: plan.title,
			},
		})

		logger.info('Plan deleted successfully', 'PlanService', {
			planId: id,
		})

		return { id }
	}

	async getPublicPlans(
		filter: GetPlansFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedPlansResult> {
		const { page = 1, limit = 20 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IPlan> = { isActive: true }

		if (filter.category) {
			query.category = filter.category
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [{ title: searchRegex }, { subtitle: searchRegex }]
		}

		const [plans, total] = await Promise.all([
			PlanModel.find(query)
				.sort({ priority: -1, createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			PlanModel.countDocuments(query).exec(),
		])

		return {
			plans,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getPlanByIdOrSlug(idOrSlug: string): Promise<IPlan> {
		const query = isValidObjectId(idOrSlug)
			? { _id: idOrSlug }
			: { slug: idOrSlug.toLowerCase().trim() }

		const plan = await PlanModel.findOne(query).exec()
		if (!plan) {
			throw new CustomError(404, 'Leasing plan not found.')
		}

		return plan
	}

	async getAdminPlans(
		filter: GetPlansFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedPlansResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IPlan> = {}

		if (filter.category) {
			query.category = filter.category
		}

		if (filter.isActive !== undefined) {
			query.isActive = filter.isActive
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ title: searchRegex },
				{ subtitle: searchRegex },
				{ slug: searchRegex },
			]
		}

		const [plans, total] = await Promise.all([
			PlanModel.find(query)
				.sort({ priority: -1, createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			PlanModel.countDocuments(query).exec(),
		])

		return {
			plans,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}
}

export const planService = new PlanService()

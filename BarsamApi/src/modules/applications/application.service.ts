import { FilterQuery, Types, isValidObjectId } from 'mongoose'
import crypto from 'crypto'
import ExcelJS from 'exceljs'
import { Stream } from 'stream'
import {
	ApplicationModel,
	IApplication,
	ApplicationStatus,
} from './application.model'
import { UserModel } from '../users/user.model'
import { PlanModel } from '../plans/plan.model'
import { smsService } from '../sms/sms.service'
import { auditLogService } from '../audit-logs/audit-log.service'
import { redisClient } from '../../common/config/redis'
import { env } from '../../common/config/env'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { escapeRegex } from '../../common/tools/string.util'
import { logger } from '../../common/tools/logger'

export interface RequestApplicationOtpResponse {
	message: string
	expiresInSeconds: number
	cooldownSeconds: number
}

export interface SubmitApplicationDto {
	phone: string
	code: string
	applicantName: string
	nationalId?: string | null
	planId?: string | null
	requestedAmount?: number | null
	vehicleDetails?: string | null
	notes?: string | null
}

export interface GetApplicationsFilterDto {
	status?: ApplicationStatus
	planId?: string
	search?: string
	startDate?: Date
	endDate?: Date
}

export interface UpdateApplicationStatusDto {
	status: ApplicationStatus
	adminNotes?: string | null
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedApplicationsResult {
	applications: IApplication[]
	total: number
	page: number
	totalPages: number
}

const formatJalaliDateTime = (date: Date): string => {
	try {
		const formatted = new Intl.DateTimeFormat(
			'fa-IR-u-ca-persian-nu-latn',
			{
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
				hour12: false,
			},
		).format(date)
		return formatted.replace(',', '')
	} catch {
		return '1405/01/01 00:00'
	}
}

const getJalaliYear = (): string => {
	try {
		const formatted = new Intl.DateTimeFormat(
			'fa-IR-u-ca-persian-nu-latn',
			{
				year: 'numeric',
			},
		).format(new Date())
		return formatted.replace(/\D/g, '') || '1405'
	} catch {
		return '1405'
	}
}

const APPLICATION_STATUS_FA_MAP: Record<ApplicationStatus, string> = {
	SUBMITTED: 'ثبت اولیه',
	IN_REVIEW: 'در حال بررسی',
	APPROVED: 'تایید شده',
	REJECTED: 'رد شده',
	CANCELLED: 'لغو شده',
}

export class ApplicationService {
	private readonly OTP_TTL_SECONDS = 120
	private readonly COOLDOWN_SECONDS = 60

	async requestOtp(
		phone: string,
		ip: string,
	): Promise<RequestApplicationOtpResponse> {
		// 1. Verify Redis Daily Limits for Phone and IP
		const phoneLimitKey = `app:ratelimit:phone:${phone}`
		const ipLimitKey = `app:ratelimit:ip:${ip}`

		const [phoneCountStr, ipCountStr] = await Promise.all([
			redisClient.get(phoneLimitKey),
			redisClient.get(ipLimitKey),
		])

		const phoneCount = Number(phoneCountStr || 0)
		if (phoneCount >= env.APP_DAILY_LIMIT_PER_PHONE) {
			throw new CustomError(
				429,
				'Daily application OTP request limit exceeded for this phone number.',
			)
		}

		const ipCount = Number(ipCountStr || 0)
		if (ipCount >= env.APP_DAILY_LIMIT_PER_IP) {
			throw new CustomError(
				429,
				'Daily application OTP request limit exceeded for this IP address.',
			)
		}

		// 2. Cooldown check
		const cooldownKey = `app:otp:cooldown:${phone}`
		const inCooldown = await redisClient.get(cooldownKey)
		if (inCooldown) {
			throw new CustomError(
				429,
				'Please wait 60 seconds before requesting another verification code.',
			)
		}

		// 3. Generate 5-digit cryptographically secure OTP
		const code = crypto.randomInt(10000, 100000).toString()

		// 4. Store in Redis
		const otpKey = `app:otp:${phone}`
		await redisClient.set(otpKey, code, 'EX', this.OTP_TTL_SECONDS)
		await redisClient.set(cooldownKey, '1', 'EX', this.COOLDOWN_SECONDS)

		if (env.NODE_ENV === 'development') {
			logger.info(
				`[DEV MODE] Application OTP for ${phone}: ${code}`,
				'ApplicationService',
			)
		}

		// 5. Dispatch SMS
		try {
			await smsService.sendSingleSms({
				provider: env.SMS_PROVIDER,
				mobile: phone,
				templateId: env.SMS_OTP_TEMPLATE_ID,
				parameters: [
					{
						name: env.SMS_OTP_PARAM_NAME,
						value: code,
					},
				],
			})
		} catch (smsError) {
			await redisClient.del(otpKey)
			await redisClient.del(cooldownKey)
			throw smsError
		}

		// 6. Increment Daily Anti-Spam Counters in Redis upon successful OTP dispatch
		const [newPhoneCount, newIpCount] = await Promise.all([
			redisClient.incr(phoneLimitKey),
			redisClient.incr(ipLimitKey),
		])

		if (newPhoneCount === 1) {
			await redisClient.expire(phoneLimitKey, 86400)
		}
		if (newIpCount === 1) {
			await redisClient.expire(ipLimitKey, 86400)
		}

		return {
			message: 'Verification code sent successfully.',
			expiresInSeconds: this.OTP_TTL_SECONDS,
			cooldownSeconds: this.COOLDOWN_SECONDS,
		}
	}

	async submitApplication(
		dto: SubmitApplicationDto,
		context: { ip: string; userAgent: string },
	): Promise<IApplication> {
		const {
			phone,
			code,
			applicantName,
			nationalId,
			planId,
			requestedAmount,
			vehicleDetails,
			notes,
		} = dto

		// 1. Verify and Burn OTP Code
		const otpKey = `app:otp:${phone}`
		const storedCode = await redisClient.get(otpKey)
		if (!storedCode || storedCode !== code) {
			throw new CustomError(400, 'Invalid or expired verification code.')
		}
		await redisClient.del(otpKey)

		// 2. Resolve Optional Plan
		let planTitle: string | null = null
		if (planId) {
			const plan = await PlanModel.findById(planId).exec()
			if (!plan) {
				throw new CustomError(404, 'Leasing plan not found.')
			}
			planTitle = plan.title
		}

		// 4. Find or Create User with APPLICANT Role
		let user = await UserModel.findOne({ phone }).exec()
		if (!user) {
			user = await UserModel.create({
				phone,
				name: applicantName,
				role: 'APPLICANT',
				status: 'ACTIVE',
			})
		} else if (!user.name && applicantName) {
			await UserModel.updateOne(
				{ _id: user._id },
				{ $set: { name: applicantName } },
				{ runValidators: true },
			)
		}

		// 5. Generate Unique Tracking Number (BRS-1405-XXXXX)
		const jalaliYear = getJalaliYear()
		let trackingNumber = ''
		let isUnique = false
		let attempts = 0

		while (!isUnique && attempts < 5) {
			attempts++
			const randomSuffix = crypto.randomInt(10000, 100000).toString()
			trackingNumber = `BRS-${jalaliYear}-${randomSuffix}`
			const exists = await ApplicationModel.exists({ trackingNumber })
			if (!exists) {
				isUnique = true
			}
		}

		if (!isUnique) {
			throw new CustomError(
				500,
				'Failed to generate unique tracking number.',
			)
		}

		// 6. Create Application Record
		const application = await ApplicationModel.create({
			trackingNumber,
			applicantName,
			phone,
			nationalId: nationalId || null,
			planId: planId ? new Types.ObjectId(planId) : null,
			planTitle,
			requestedAmount:
				requestedAmount !== undefined && requestedAmount !== null
					? Number(requestedAmount)
					: null,
			vehicleDetails: vehicleDetails || null,
			notes: notes || null,
			status: 'SUBMITTED',
			userId: user._id,
			ip: context.ip,
			userAgent: context.userAgent,
		})

		// 7. Audit Log
		await auditLogService.logEvent({
			userId: user._id,
			action: 'APPLICATION_SUBMITTED',
			ip: context.ip,
			userAgent: context.userAgent,
			metadata: {
				applicationId: application._id.toString(),
				trackingNumber: application.trackingNumber,
				planId: planId || null,
			},
		})

		logger.info(
			'Application submitted successfully',
			'ApplicationService',
			{
				applicationId: application._id.toString(),
				trackingNumber: application.trackingNumber,
				phone,
			},
		)

		// 8. Dispatch Confirmation SMS (Non-blocking / resilient)
		try {
			await smsService.sendSingleSms({
				provider: env.SMS_PROVIDER,
				mobile: phone,
				templateId: env.SMS_APP_CONFIRM_TEMPLATE_ID,
				parameters: [
					{
						name: 'NAME',
						value: applicantName,
					},
				],
			})
		} catch (smsError: any) {
			logger.warn(
				`Failed to dispatch application confirmation SMS to ${phone}: ${smsError?.message || smsError}`,
				'ApplicationService',
			)
		}

		return application
	}

	async getApplications(
		filter: GetApplicationsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedApplicationsResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query = this.buildFilterQuery(filter)

		const [applications, total] = await Promise.all([
			ApplicationModel.find(query)
				.populate('planId', 'title slug category maxAmountText')
				.populate('userId', 'phone name status')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			ApplicationModel.countDocuments(query).exec(),
		])

		return {
			applications,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getApplicationById(id: string): Promise<IApplication> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid application ID format.')
		}

		const application = await ApplicationModel.findById(id)
			.populate('planId')
			.populate('userId', 'phone name role status')
			.populate('reviewedBy', 'name phone role')
			.exec()

		if (!application) {
			throw new CustomError(404, 'Application not found.')
		}

		return application
	}

	async updateApplicationStatus(
		id: string,
		dto: UpdateApplicationStatusDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IApplication> {
		const payload = cleanPayload({
			status: dto.status,
			adminNotes: dto.adminNotes,
			reviewedBy: new Types.ObjectId(adminId),
		})

		const application = await ApplicationModel.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		)

		if (!application) {
			throw new CustomError(404, 'Application not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'APPLICATION_STATUS_UPDATED',
			ip,
			userAgent,
			metadata: {
				applicationId: id,
				newStatus: dto.status,
			},
		})

		logger.info('Application status updated', 'ApplicationService', {
			applicationId: id,
			newStatus: dto.status,
		})

		return application
	}

	async getMyApplications(userId: string): Promise<IApplication[]> {
		if (!isValidObjectId(userId)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		return ApplicationModel.find({ userId: new Types.ObjectId(userId) })
			.populate('planId', 'title slug category maxAmountText')
			.sort({ createdAt: -1 })
			.exec()
	}

	/**
	 * Exports applications to an Excel (.xlsx) file.
	 * STRICT REQUIREMENT: Includes ONLY the Jalali date column.
	 * Does NOT include any Gregorian date column.
	 */
	async exportToExcel(
		stream: Stream,
		filter: GetApplicationsFilterDto = {},
	): Promise<void> {
		const query = this.buildFilterQuery(filter)
		const cursor = ApplicationModel.find(query)
			.populate('planId', 'title')
			.sort({ createdAt: -1 })
			.cursor()

		const workbook = new ExcelJS.Workbook()
		workbook.creator = 'Barsam Bazargan'
		workbook.created = new Date()

		const worksheet = workbook.addWorksheet('درخواست‌های تسهیلات', {
			views: [{ rightToLeft: true }],
		})

		// ONLY Jalali date column is included, per strict user instruction.
		worksheet.columns = [
			{ header: 'کد پیگیری', key: 'trackingNumber', width: 22 },
			{ header: 'نام متقاضی', key: 'applicantName', width: 25 },
			{ header: 'شماره همراه', key: 'phone', width: 18 },
			{ header: 'کد ملی', key: 'nationalId', width: 16 },
			{ header: 'طرح تسهیلاتی', key: 'planTitle', width: 28 },
			{
				header: 'مبلغ درخواستی (تومان)',
				key: 'requestedAmount',
				width: 22,
			},
			{ header: 'مشخصات خودرو', key: 'vehicleDetails', width: 25 },
			{ header: 'وضعیت', key: 'statusText', width: 18 },
			{ header: 'توضیحات متقاضی', key: 'notes', width: 35 },
			{ header: 'یادداشت مدیریت', key: 'adminNotes', width: 35 },
			{ header: 'تاریخ ثبت (شمسی)', key: 'jalaliDate', width: 24 },
		]

		// Style Header Row
		const headerRow = worksheet.getRow(1)
		headerRow.height = 30
		headerRow.eachCell((cell) => {
			cell.font = {
				name: 'Tahoma',
				size: 11,
				bold: true,
				color: { argb: 'FFFFFFFF' },
			}
			cell.fill = {
				type: 'pattern',
				pattern: 'solid',
				fgColor: { argb: 'FF1E293B' },
			}
			cell.alignment = {
				vertical: 'middle',
				horizontal: 'center',
			}
			cell.border = {
				top: { style: 'thin' },
				left: { style: 'thin' },
				bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
				right: { style: 'thin' },
			}
		})

		// Add Rows via streaming cursor to optimize memory footprint
		for await (const app of cursor) {
			const jalaliDate = formatJalaliDateTime(app.createdAt)
			const statusText =
				APPLICATION_STATUS_FA_MAP[app.status] || app.status

			const row = worksheet.addRow({
				trackingNumber: app.trackingNumber,
				applicantName: app.applicantName,
				phone: app.phone,
				nationalId: app.nationalId || '-',
				planTitle:
					app.planTitle ||
					(app.planId as any)?.title ||
					'ثبت‌نام عمومی تسهیلات',
				requestedAmount: app.requestedAmount
					? app.requestedAmount.toLocaleString('fa-IR')
					: '-',
				vehicleDetails: app.vehicleDetails || '-',
				statusText,
				notes: app.notes || '-',
				adminNotes: app.adminNotes || '-',
				jalaliDate,
			})

			row.height = 24
			row.eachCell((cell) => {
				cell.font = { name: 'Tahoma', size: 10 }
				cell.alignment = { vertical: 'middle', horizontal: 'center' }
				cell.border = {
					top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
					left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
					bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
					right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
				}
			})
		}

		await workbook.xlsx.write(stream)
	}

	private buildFilterQuery(
		filter: GetApplicationsFilterDto,
	): FilterQuery<IApplication> {
		const query: FilterQuery<IApplication> = {}

		if (filter.status) {
			query.status = filter.status
		}

		if (filter.planId && isValidObjectId(filter.planId)) {
			query.planId = new Types.ObjectId(filter.planId)
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ trackingNumber: searchRegex },
				{ applicantName: searchRegex },
				{ phone: searchRegex },
				{ planTitle: searchRegex },
			]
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

		return query
	}

	async trackApplication(trackingNumber: string, ip?: string) {
		if (ip) {
			const trackLimitKey = `app:track:ratelimit:ip:${ip}`
			const currentCount = await redisClient.incr(trackLimitKey)
			if (currentCount === 1) {
				await redisClient.expire(trackLimitKey, 60)
			}
			if (currentCount > 30) {
				throw new CustomError(
					429,
					'Too many tracking requests. Please try again in a minute.',
				)
			}
		}

		const application = await ApplicationModel.findOne({
			trackingNumber: trackingNumber.trim().toUpperCase(),
		})
			.populate('planId', 'title category maxAmountTomans maxAmountText')
			.lean()

		if (!application) {
			throw new CustomError(
				404,
				'Application with this tracking number was not found.',
			)
		}

		const nameParts = (application.applicantName || '').trim().split(/\s+/)
		const maskedName = nameParts
			.map((part) => (part.length > 1 ? `${part[0]}***` : part))
			.join(' ')

		let timelineStep = 1
		if (application.status === 'IN_REVIEW') timelineStep = 2
		else if (application.status === 'APPROVED') timelineStep = 4
		else if (
			application.status === 'REJECTED' ||
			application.status === 'CANCELLED'
		)
			timelineStep = 5

		return {
			trackingNumber: application.trackingNumber,
			status: application.status,
			maskedName,
			planTitle:
				application.planTitle ||
				(application.planId as any)?.title ||
				'ثبت‌نام عمومی تسهیلات',
			notes: application.notes,
			createdAt: application.createdAt,
			timelineStep,
		}
	}
}

export const applicationService = new ApplicationService()

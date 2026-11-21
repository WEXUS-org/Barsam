import { Schema, model, Document, Model } from 'mongoose'

export type PlanCategory =
	'VEHICLE_LEASING' | 'WORKING_CAPITAL' | 'COMMERCIAL_VEHICLE' | 'OTHER'

export type PlanAcceptanceStatus = 'ACCEPTING' | 'PAUSED' | 'COMPLETED'

export const PLAN_CATEGORIES: PlanCategory[] = [
	'VEHICLE_LEASING',
	'WORKING_CAPITAL',
	'COMMERCIAL_VEHICLE',
	'OTHER',
]

export const PLAN_ACCEPTANCE_STATUSES: PlanAcceptanceStatus[] = [
	'ACCEPTING',
	'PAUSED',
	'COMPLETED',
]

export const PLAN_ACCEPTANCE_STATUS_TEXT_MAP: Record<
	PlanAcceptanceStatus,
	string
> = {
	ACCEPTING: 'در حال پذیرش متقاضی',
	PAUSED: 'توقف موقت پذیرش',
	COMPLETED: 'تکمیل ظرفیت',
}

export interface IPlan extends Document {
	title: string
	slug: string
	subtitle: string
	category: PlanCategory
	maxAmountTomans: number
	maxAmountText: string
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText: string
	acceptanceStatus: PlanAcceptanceStatus
	acceptanceStatusText: string
	prepaymentText: string
	guaranteeText: string
	requiredDocuments: string[]
	coverImage?: string | null
	icon?: string | null
	priority: number
	isActive: boolean
	createdAt: Date
	updatedAt: Date
}

const PlanSchema = new Schema<IPlan>(
	{
		title: {
			type: String,
			required: true,
			trim: true,
		},
		slug: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		subtitle: {
			type: String,
			required: true,
			trim: true,
		},
		category: {
			type: String,
			enum: PLAN_CATEGORIES,
			required: true,
			index: true,
		},
		maxAmountTomans: {
			type: Number,
			required: true,
			min: 0,
		},
		maxAmountText: {
			type: String,
			required: true,
			trim: true,
		},
		minRepaymentMonths: {
			type: Number,
			min: 1,
			default: null,
		},
		maxRepaymentMonths: {
			type: Number,
			min: 1,
			default: null,
		},
		repaymentText: {
			type: String,
			required: true,
			trim: true,
		},
		acceptanceStatus: {
			type: String,
			enum: PLAN_ACCEPTANCE_STATUSES,
			default: 'ACCEPTING',
			index: true,
		},
		acceptanceStatusText: {
			type: String,
			required: true,
			trim: true,
		},
		prepaymentText: {
			type: String,
			required: true,
			default: 'مطابق ضوابط اعتبارسنجی',
			trim: true,
		},
		guaranteeText: {
			type: String,
			required: true,
			default: 'مطابق ضوابط اعتبارسنجی',
			trim: true,
		},
		requiredDocuments: {
			type: [String],
			default: [],
		},
		coverImage: {
			type: String,
			default: null,
		},
		icon: {
			type: String,
			default: null,
		},
		priority: {
			type: Number,
			default: 0,
			index: true,
		},
		isActive: {
			type: Boolean,
			default: true,
			index: true,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

PlanSchema.index({ category: 1, isActive: 1 })
PlanSchema.index({ priority: -1, createdAt: -1 })

export const PlanModel: Model<IPlan> = model<IPlan>('Plan', PlanSchema)

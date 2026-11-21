import { Schema, model, Document, Model, Types } from 'mongoose'

export type ApplicationStatus =
	'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

export const APPLICATION_STATUSES: ApplicationStatus[] = [
	'SUBMITTED',
	'IN_REVIEW',
	'APPROVED',
	'REJECTED',
	'CANCELLED',
]

export interface IApplication extends Document {
	trackingNumber: string
	applicantName: string
	phone: string
	nationalId?: string | null
	planId?: Types.ObjectId | null
	planTitle?: string | null
	requestedAmount?: number | null
	vehicleDetails?: string | null
	notes?: string | null
	status: ApplicationStatus
	userId: Types.ObjectId
	adminNotes?: string | null
	reviewedBy?: Types.ObjectId | null
	ip: string
	userAgent: string
	createdAt: Date
	updatedAt: Date
}

const ApplicationSchema = new Schema<IApplication>(
	{
		trackingNumber: {
			type: String,
			required: true,
			unique: true,
			uppercase: true,
			trim: true,
		},
		applicantName: {
			type: String,
			required: true,
			trim: true,
		},
		phone: {
			type: String,
			required: true,
			trim: true,
			match: [
				/^\+989\d{9}$/,
				'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
			],
		},
		nationalId: {
			type: String,
			default: null,
			trim: true,
		},
		planId: {
			type: Schema.Types.ObjectId,
			ref: 'Plan',
			default: null,
		},
		planTitle: {
			type: String,
			default: null,
			trim: true,
		},
		requestedAmount: {
			type: Number,
			default: null,
		},
		vehicleDetails: {
			type: String,
			default: null,
			trim: true,
		},
		notes: {
			type: String,
			default: null,
			trim: true,
		},
		status: {
			type: String,
			enum: APPLICATION_STATUSES,
			default: 'SUBMITTED',
		},
		userId: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		adminNotes: {
			type: String,
			default: null,
			trim: true,
		},
		reviewedBy: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			default: null,
		},
		ip: {
			type: String,
			required: true,
			trim: true,
		},
		userAgent: {
			type: String,
			required: true,
			trim: true,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

ApplicationSchema.index({ phone: 1 })
ApplicationSchema.index({ planId: 1 })
ApplicationSchema.index({ userId: 1 })
ApplicationSchema.index({ status: 1 })
ApplicationSchema.index({ createdAt: -1 })

export const ApplicationModel: Model<IApplication> = model<IApplication>(
	'Application',
	ApplicationSchema,
)

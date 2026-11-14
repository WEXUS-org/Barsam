import { Schema, model, Document, Model, Types } from 'mongoose'

export type ContactSubject =
	'leasing-plans' | 'tracking' | 'partnership' | 'other'

export type ContactStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

export const CONTACT_SUBJECTS: ContactSubject[] = [
	'leasing-plans',
	'tracking',
	'partnership',
	'other',
]

export const CONTACT_STATUSES: ContactStatus[] = [
	'PENDING',
	'IN_PROGRESS',
	'RESOLVED',
	'CLOSED',
]

export interface IContact extends Document {
	fullName: string
	phone: string
	subject: ContactSubject
	message: string
	status: ContactStatus
	adminNotes?: string | null
	respondedBy?: Types.ObjectId | null
	ip: string
	userAgent: string
	createdAt: Date
	updatedAt: Date
}

const ContactSchema = new Schema<IContact>(
	{
		fullName: {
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
		subject: {
			type: String,
			enum: CONTACT_SUBJECTS,
			required: true,
		},
		message: {
			type: String,
			required: true,
			trim: true,
		},
		status: {
			type: String,
			enum: CONTACT_STATUSES,
			default: 'PENDING',
		},
		adminNotes: {
			type: String,
			default: null,
			trim: true,
		},
		respondedBy: {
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

ContactSchema.index({ status: 1 })
ContactSchema.index({ subject: 1 })
ContactSchema.index({ createdAt: -1 })

export const ContactModel: Model<IContact> = model<IContact>(
	'Contact',
	ContactSchema,
)

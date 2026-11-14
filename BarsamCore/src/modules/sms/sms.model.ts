import { Schema, model, Document, Model } from 'mongoose'

export type SmsStatusType = 'PENDING' | 'SENT' | 'FAILED'

export interface ISmsParameterLog {
	name: string
	value?: string
}

export interface ISmsLog extends Document {
	provider: string
	mobile: string
	templateId: number
	parameters: ISmsParameterLog[]
	status: SmsStatusType
	providerResponse?: Record<string, unknown> | unknown
	errorMessage?: string
	executionTimeMs?: number
	createdAt: Date
	updatedAt: Date
}

const SmsParameterSchema = new Schema<ISmsParameterLog>(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		value: {
			type: String,
			required: false,
			trim: true,
			default: '***',
		},
	},
	{ _id: false },
)

const SmsLogSchema = new Schema<ISmsLog>(
	{
		provider: {
			type: String,
			required: true,
			trim: true,
			uppercase: true,
			index: true,
		},
		mobile: {
			type: String,
			required: true,
			trim: true,
			index: true,
		},
		templateId: {
			type: Number,
			required: true,
		},
		parameters: {
			type: [SmsParameterSchema],
			required: true,
			default: [],
		},
		status: {
			type: String,
			enum: ['PENDING', 'SENT', 'FAILED'],
			default: 'PENDING',
			index: true,
		},
		providerResponse: {
			type: Schema.Types.Mixed,
			default: null,
		},
		errorMessage: {
			type: String,
			default: null,
		},
		executionTimeMs: {
			type: Number,
			default: 0,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

export const SmsLogModel: Model<ISmsLog> = model<ISmsLog>(
	'SmsLog',
	SmsLogSchema,
)

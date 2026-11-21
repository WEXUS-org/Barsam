import { Schema, model, Document, Model } from 'mongoose'

export interface IBanner extends Document {
	imageUrl: string
	title?: string | null
	subtitle?: string | null
	linkUrl?: string | null
	order: number
	isActive: boolean
	createdAt: Date
	updatedAt: Date
}

const BannerSchema = new Schema<IBanner>(
	{
		imageUrl: {
			type: String,
			required: true,
			trim: true,
		},
		title: {
			type: String,
			default: null,
			trim: true,
		},
		subtitle: {
			type: String,
			default: null,
			trim: true,
		},
		linkUrl: {
			type: String,
			default: null,
			trim: true,
		},
		order: {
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

BannerSchema.index({ order: 1, createdAt: -1 })

export const Banner: Model<IBanner> = model<IBanner>('Banner', BannerSchema)

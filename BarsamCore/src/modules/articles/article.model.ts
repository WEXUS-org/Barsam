import { Schema, model, Document, Model, Types } from 'mongoose'

export interface IArticle extends Document {
	title: string
	slug: string
	excerpt: string
	content: string
	coverImage?: string | null
	category?: string | null
	author: Types.ObjectId
	tags: string[]
	readTimeMinutes: number
	viewsCount: number
	isPublished: boolean
	publishedAt?: Date | null
	createdAt: Date
	updatedAt: Date
}

const ArticleSchema = new Schema<IArticle>(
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
		excerpt: {
			type: String,
			required: true,
			trim: true,
		},
		content: {
			type: String,
			required: true,
		},
		coverImage: {
			type: String,
			default: null,
		},
		category: {
			type: String,
			default: null,
			trim: true,
			index: true,
		},
		author: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		tags: {
			type: [String],
			default: [],
		},
		readTimeMinutes: {
			type: Number,
			default: 1,
			min: 1,
		},
		viewsCount: {
			type: Number,
			default: 0,
			min: 0,
		},
		isPublished: {
			type: Boolean,
			default: false,
		},
		publishedAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

ArticleSchema.index({ isPublished: 1, publishedAt: -1 })
ArticleSchema.index({ tags: 1 })

export const ArticleModel: Model<IArticle> = model<IArticle>(
	'Article',
	ArticleSchema,
)

'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
import { IArticle } from '@/types/domain'

const ArticleSchema = z.object({
	title: z.string().min(2, 'Title is required.'),
	slug: z
		.string()
		.min(2, 'Slug is required.')
		.regex(
			/^[a-z0-9-]+$/,
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),
	excerpt: z.string().min(5, 'Excerpt is required.'),
	content: z.string().min(10, 'Content is required.'),
	category: z.string().optional(),
	coverImage: z.string().optional(),
	tags: z.string().optional(), // Comma-separated
	readTimeMinutes: z.coerce.number().int().min(1).default(5),
	isPublished: z.boolean().default(false),
})

export async function createArticleAction(
	prevState: ActionResult<IArticle> | null,
	formData: FormData,
): Promise<ActionResult<IArticle>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		excerpt: formData.get('excerpt'),
		content: formData.get('content'),
		category: formData.get('category') || '',
		coverImage: formData.get('coverImage') || '',
		tags: formData.get('tags') || '',
		readTimeMinutes: formData.get('readTimeMinutes') || 5,
		isPublished: formData.get('isPublished') === 'true',
	}

	const validated = ArticleSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const tagsArray = validated.data.tags
		? validated.data.tags
				.split(',')
				.map((t) => t.trim())
				.filter(Boolean)
		: []

	const payload = {
		...validated.data,
		coverImage: validated.data.coverImage || null,
		category: validated.data.category || null,
		tags: tagsArray,
	}

	const { data, error } = await serverFetch<IArticle>('/articles', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/articles')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Article created successfully.',
	}
}

export async function updateArticleAction(
	id: string,
	prevState: ActionResult<IArticle> | null,
	formData: FormData,
): Promise<ActionResult<IArticle>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		excerpt: formData.get('excerpt'),
		content: formData.get('content'),
		category: formData.get('category') || '',
		coverImage: formData.get('coverImage') || '',
		tags: formData.get('tags') || '',
		readTimeMinutes: formData.get('readTimeMinutes') || 5,
		isPublished: formData.get('isPublished') === 'true',
	}

	const validated = ArticleSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const tagsArray = validated.data.tags
		? validated.data.tags
				.split(',')
				.map((t) => t.trim())
				.filter(Boolean)
		: []

	const payload = {
		...validated.data,
		coverImage: validated.data.coverImage || null,
		category: validated.data.category || null,
		tags: tagsArray,
	}

	const { data, error } = await serverFetch<IArticle>(`/articles/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/articles')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Article updated successfully.',
	}
}

export async function deleteArticleAction(id: string): Promise<ActionResult> {
	if (!id) {
		return { success: false, message: 'Article ID is required.' }
	}

	const { error } = await serverFetch(`/articles/${id}`, {
		method: 'DELETE',
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/articles')
	revalidatePath('/')
	return { success: true, message: 'Article deleted successfully.' }
}

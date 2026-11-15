'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
import { IAnnouncement } from '@/types/domain'

const AnnouncementSchema = z.object({
	title: z.string().min(2, 'Title is required.'),
	slug: z
		.string()
		.min(2, 'Slug is required.')
		.regex(
			/^[a-z0-9-]+$/,
			'Slug must contain only lowercase alphanumeric characters and hyphens.',
		),
	summary: z.string().min(5, 'Summary is required.'),
	content: z.string().min(10, 'Content is required.'),
	announcementNumber: z.string().optional(),
	isPinned: z.boolean().default(false),
	isPublished: z.boolean().default(true),
})

export async function createAnnouncementAction(
	prevState: ActionResult<IAnnouncement> | null,
	formData: FormData,
): Promise<ActionResult<IAnnouncement>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		summary: formData.get('summary'),
		content: formData.get('content'),
		announcementNumber: formData.get('announcementNumber') || '',
		isPinned: formData.get('isPinned') === 'true',
		isPublished: formData.get('isPublished') !== 'false',
	}

	const validated = AnnouncementSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const payload = {
		...validated.data,
		announcementNumber: validated.data.announcementNumber || null,
	}

	const { data, error } = await serverFetch<IAnnouncement>('/announcements', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/announcements')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Announcement created successfully.',
	}
}

export async function updateAnnouncementAction(
	id: string,
	prevState: ActionResult<IAnnouncement> | null,
	formData: FormData,
): Promise<ActionResult<IAnnouncement>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		summary: formData.get('summary'),
		content: formData.get('content'),
		announcementNumber: formData.get('announcementNumber') || '',
		isPinned: formData.get('isPinned') === 'true',
		isPublished: formData.get('isPublished') !== 'false',
	}

	const validated = AnnouncementSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const payload = {
		...validated.data,
		announcementNumber: validated.data.announcementNumber || null,
	}

	const { data, error } = await serverFetch<IAnnouncement>(
		`/announcements/${id}`,
		{
			method: 'PATCH',
			body: JSON.stringify(payload),
		},
	)

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/announcements')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Announcement updated successfully.',
	}
}

export async function deleteAnnouncementAction(
	id: string,
): Promise<ActionResult> {
	if (!id) {
		return { success: false, message: 'Announcement ID is required.' }
	}

	const { error } = await serverFetch(`/announcements/${id}`, {
		method: 'DELETE',
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/announcements')
	revalidatePath('/')
	return { success: true, message: 'Announcement deleted successfully.' }
}

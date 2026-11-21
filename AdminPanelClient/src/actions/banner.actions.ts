'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
import { IBanner } from '@/types/domain'

const BannerSchema = z.object({
	imageUrl: z.string().min(1, 'Banner image URL is required.'),
	title: z.string().optional().or(z.literal('')),
	subtitle: z.string().optional().or(z.literal('')),
	linkUrl: z.string().optional().or(z.literal('')),
	order: z.coerce.number().int().min(0).default(0),
	isActive: z.boolean().default(true),
})

export async function createBannerAction(
	prevState: ActionResult<IBanner> | null,
	formData: FormData,
): Promise<ActionResult<IBanner>> {
	const raw = {
		imageUrl: formData.get('imageUrl'),
		title: formData.get('title') || undefined,
		subtitle: formData.get('subtitle') || undefined,
		linkUrl: formData.get('linkUrl') || undefined,
		order: formData.get('order') || 0,
		isActive: formData.get('isActive') !== 'false',
	}

	const validated = BannerSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const payload = {
		imageUrl: validated.data.imageUrl,
		title: validated.data.title?.trim() || null,
		subtitle: validated.data.subtitle?.trim() || null,
		linkUrl: validated.data.linkUrl?.trim() || null,
		order: validated.data.order,
		isActive: validated.data.isActive,
	}

	const { data, error } = await serverFetch<IBanner>('/banners', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/banners')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Hero banner created successfully.',
	}
}

export async function updateBannerAction(
	id: string,
	prevState: ActionResult<IBanner> | null,
	formData: FormData,
): Promise<ActionResult<IBanner>> {
	const raw = {
		imageUrl: formData.get('imageUrl'),
		title: formData.get('title') || undefined,
		subtitle: formData.get('subtitle') || undefined,
		linkUrl: formData.get('linkUrl') || undefined,
		order: formData.get('order') || 0,
		isActive: formData.get('isActive') !== 'false',
	}

	const validated = BannerSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const payload = {
		imageUrl: validated.data.imageUrl,
		title: validated.data.title?.trim() || null,
		subtitle: validated.data.subtitle?.trim() || null,
		linkUrl: validated.data.linkUrl?.trim() || null,
		order: validated.data.order,
		isActive: validated.data.isActive,
	}

	const { data, error } = await serverFetch<IBanner>(`/banners/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/banners')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Hero banner updated successfully.',
	}
}

export async function deleteBannerAction(id: string): Promise<ActionResult<void>> {
	const { error } = await serverFetch(`/banners/${id}`, {
		method: 'DELETE',
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/banners')
	revalidatePath('/')
	return {
		success: true,
		message: 'Hero banner deleted successfully.',
	}
}

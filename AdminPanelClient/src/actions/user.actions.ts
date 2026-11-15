'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
import { IUser } from '@/types/domain'
import { toLatinDigits } from '@/lib/utils'

function normalizeIranPhone(phone: string): string {
	const p = toLatinDigits(phone).trim()
	if (p.startsWith('09') && p.length === 11) {
		return `+98${p.slice(1)}`
	}
	if (p.startsWith('9') && p.length === 10) {
		return `+98${p}`
	}
	if (p.startsWith('+989') && p.length === 13) {
		return p
	}
	return p
}

const CreateOperatorSchema = z.object({
	phone: z.string().min(10, 'Invalid phone number format.'),
	name: z.string().min(2, 'Name must be at least 2 characters.'),
	email: z
		.string()
		.email('Invalid email address.')
		.optional()
		.or(z.literal('')),
	password: z.string().min(8, 'Password must be at least 8 characters.'),
	status: z.enum(['ACTIVE', 'BANNED', 'DEACTIVATED']).default('ACTIVE'),
	twoFactorEnabled: z.boolean().default(false),
})

export async function createOperatorAction(
	prevState: ActionResult<IUser> | null,
	formData: FormData,
): Promise<ActionResult<IUser>> {
	const raw = {
		phone: formData.get('phone'),
		name: formData.get('name'),
		email: formData.get('email') || '',
		password: formData.get('password'),
		status: formData.get('status') || 'ACTIVE',
		twoFactorEnabled: formData.get('twoFactorEnabled') === 'true',
	}

	const validated = CreateOperatorSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const normalizedPhone = normalizeIranPhone(validated.data.phone)
	const payload = {
		...validated.data,
		phone: normalizedPhone,
		email: validated.data.email || undefined,
		metaData: {
			department: 'MANAGEMENT',
		},
	}

	const { data, error } = await serverFetch<IUser>('/admin/operators', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/users')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Operator created successfully.',
	}
}

const UpdateUserStatusSchema = z.object({
	userId: z.string().min(1, 'User ID is required.'),
	status: z.enum(['ACTIVE', 'BANNED', 'DEACTIVATED']),
})

export async function updateUserStatusAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = Object.fromEntries(formData.entries())
	const validated = UpdateUserStatusSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const { userId, status } = validated.data
	const { error } = await serverFetch(`/users/${userId}/status`, {
		method: 'PATCH',
		body: JSON.stringify({ status }),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/users')
	return { success: true, message: 'User status updated successfully.' }
}

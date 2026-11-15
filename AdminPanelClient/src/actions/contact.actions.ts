'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'

const UpdateContactStatusSchema = z.object({
	id: z.string().min(1, 'Contact ID is required.'),
	status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']),
	adminNotes: z.string().optional(),
})

export async function updateContactStatusAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = Object.fromEntries(formData.entries())
	const validated = UpdateContactStatusSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const { id, status, adminNotes } = validated.data
	const { error } = await serverFetch(`/contacts/${id}`, {
		method: 'PATCH',
		body: JSON.stringify({ status, adminNotes }),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/contacts')
	revalidatePath('/')
	return {
		success: true,
		message: 'Contact message status updated successfully.',
	}
}

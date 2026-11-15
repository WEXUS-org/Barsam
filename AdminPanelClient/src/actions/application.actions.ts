'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'

const UpdateStatusSchema = z.object({
	applicationId: z.string().min(1, 'Application ID is required.'),
	status: z.enum([
		'SUBMITTED',
		'IN_REVIEW',
		'APPROVED',
		'REJECTED',
		'CANCELLED',
	]),
	adminNotes: z.string().optional(),
})

export async function updateApplicationStatusAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = Object.fromEntries(formData.entries())
	const validated = UpdateStatusSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const { applicationId, status, adminNotes } = validated.data
	const { error } = await serverFetch(
		`/applications/${applicationId}/status`,
		{
			method: 'PATCH',
			body: JSON.stringify({ status, adminNotes }),
		},
	)

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/applications')
	revalidatePath(`/applications/${applicationId}`)
	revalidatePath('/')
	return {
		success: true,
		message: 'Application status updated successfully.',
	}
}

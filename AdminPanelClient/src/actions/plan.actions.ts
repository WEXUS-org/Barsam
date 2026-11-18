'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
import { IPlan } from '@/types/domain'

const optionalRepaymentMonth = z.preprocess((val) => {
	if (val === '' || val === null || val === undefined) return undefined
	const n = Number(val)
	return isNaN(n) ? val : n
}, z.number({ invalid_type_error: 'مدت بازپرداخت باید عدد باشد.' }).int('مدت بازپرداخت باید عدد صحیح باشد.').min(1, 'مدت بازپرداخت باید حداقل ۱ ماه باشد.').optional())

const PlanSchema = z
	.object({
		title: z.string().min(2, 'Title is required.'),
		slug: z
			.string()
			.min(2, 'Slug is required.')
			.regex(
				/^[a-z0-9-]+$/,
				'Slug must contain only lowercase alphanumeric characters and hyphens.',
			),
		subtitle: z.string().min(2, 'Subtitle is required.'),
		category: z.enum([
			'VEHICLE_LEASING',
			'WORKING_CAPITAL',
			'COMMERCIAL_VEHICLE',
			'OTHER',
		]),
		maxAmountTomans: z.coerce
			.number()
			.min(0, 'Max amount must be positive.'),
		maxAmountText: z.string().min(1, 'Max amount text is required.'),
		minRepaymentMonths: optionalRepaymentMonth,
		maxRepaymentMonths: optionalRepaymentMonth,
		repaymentText: z.string().min(1, 'Repayment text is required.'),
		acceptanceStatus: z
			.enum(['ACCEPTING', 'PAUSED', 'COMPLETED'])
			.default('ACCEPTING'),
		acceptanceStatusText: z
			.string()
			.min(1, 'Acceptance status text is required.'),
		description: z.string().optional(),
		requiredDocuments: z.string().optional(), // Comma-separated or newline
		priority: z.coerce.number().int().default(0),
		isActive: z.boolean().default(true),
	})
	.superRefine((data, ctx) => {
		const hasMin =
			data.minRepaymentMonths !== undefined &&
			data.minRepaymentMonths !== null
		const hasMax =
			data.maxRepaymentMonths !== undefined &&
			data.maxRepaymentMonths !== null

		if (!hasMin && !hasMax) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message:
					'تکمیل حداقل یکی از فیلدهای حداقل یا حداکثر مدت بازپرداخت الزامی است.',
				path: ['minRepaymentMonths'],
			})
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message:
					'تکمیل حداقل یکی از فیلدهای حداقل یا حداکثر مدت بازپرداخت الزامی است.',
				path: ['maxRepaymentMonths'],
			})
		} else if (
			hasMin &&
			hasMax &&
			data.minRepaymentMonths! > data.maxRepaymentMonths!
		) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message:
					'حداقل مدت بازپرداخت نمی‌تواند بیشتر از حداکثر مدت بازپرداخت باشد.',
				path: ['minRepaymentMonths'],
			})
		}
	})

export async function createPlanAction(
	prevState: ActionResult<IPlan> | null,
	formData: FormData,
): Promise<ActionResult<IPlan>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		subtitle: formData.get('subtitle'),
		category: formData.get('category'),
		maxAmountTomans: formData.get('maxAmountTomans'),
		maxAmountText: formData.get('maxAmountText'),
		minRepaymentMonths: formData.get('minRepaymentMonths'),
		maxRepaymentMonths: formData.get('maxRepaymentMonths'),
		repaymentText: formData.get('repaymentText'),
		acceptanceStatus: formData.get('acceptanceStatus') || 'ACCEPTING',
		acceptanceStatusText:
			formData.get('acceptanceStatusText') || 'Accepting Applications',
		description: formData.get('description') || '',
		requiredDocuments: formData.get('requiredDocuments') || '',
		priority: formData.get('priority') || 0,
		isActive: formData.get('isActive') !== 'false',
	}

	const validated = PlanSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const docsArray = validated.data.requiredDocuments
		? validated.data.requiredDocuments
				.split('\n')
				.map((d) => d.trim())
				.filter(Boolean)
		: []

	const payload = {
		...validated.data,
		minRepaymentMonths: validated.data.minRepaymentMonths ?? null,
		maxRepaymentMonths: validated.data.maxRepaymentMonths ?? null,
		requiredDocuments: docsArray,
	}

	const { data, error } = await serverFetch<IPlan>('/plans', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/plans')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Plan created successfully.',
	}
}

export async function updatePlanAction(
	id: string,
	prevState: ActionResult<IPlan> | null,
	formData: FormData,
): Promise<ActionResult<IPlan>> {
	const raw = {
		title: formData.get('title'),
		slug: formData.get('slug'),
		subtitle: formData.get('subtitle'),
		category: formData.get('category'),
		maxAmountTomans: formData.get('maxAmountTomans'),
		maxAmountText: formData.get('maxAmountText'),
		minRepaymentMonths: formData.get('minRepaymentMonths'),
		maxRepaymentMonths: formData.get('maxRepaymentMonths'),
		repaymentText: formData.get('repaymentText'),
		acceptanceStatus: formData.get('acceptanceStatus') || 'ACCEPTING',
		acceptanceStatusText:
			formData.get('acceptanceStatusText') || 'Accepting Applications',
		description: formData.get('description') || '',
		requiredDocuments: formData.get('requiredDocuments') || '',
		priority: formData.get('priority') || 0,
		isActive: formData.get('isActive') !== 'false',
	}

	const validated = PlanSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const docsArray = validated.data.requiredDocuments
		? validated.data.requiredDocuments
				.split('\n')
				.map((d) => d.trim())
				.filter(Boolean)
		: []

	const payload = {
		...validated.data,
		minRepaymentMonths: validated.data.minRepaymentMonths ?? null,
		maxRepaymentMonths: validated.data.maxRepaymentMonths ?? null,
		requiredDocuments: docsArray,
	}

	const { data, error } = await serverFetch<IPlan>(`/plans/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/plans')
	revalidatePath('/')
	return {
		success: true,
		data: data ?? undefined,
		message: 'Plan updated successfully.',
	}
}

export async function deletePlanAction(id: string): Promise<ActionResult> {
	if (!id) {
		return { success: false, message: 'Plan ID is required.' }
	}

	const { error } = await serverFetch(`/plans/${id}`, {
		method: 'DELETE',
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/plans')
	revalidatePath('/')
	return { success: true, message: 'Plan deleted successfully.' }
}

export async function togglePlanStatusAction(
	id: string,
	currentStatus: boolean,
): Promise<ActionResult> {
	const { error } = await serverFetch(`/plans/${id}`, {
		method: 'PATCH',
		body: JSON.stringify({ isActive: !currentStatus }),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/plans')
	revalidatePath('/')
	return { success: true, message: 'Plan status updated successfully.' }
}

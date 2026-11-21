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
}, z.number({ invalid_type_error: 'Repayment month must be a number.' }).int('Repayment month must be an integer.').min(1, 'Repayment month must be at least 1 month.').optional())

const ACCEPTANCE_STATUS_TEXT_MAP: Record<string, string> = {
	ACCEPTING: 'در حال پذیرش متقاضی',
	PAUSED: 'توقف موقت پذیرش',
	COMPLETED: 'تکمیل ظرفیت',
}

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
		prepaymentText: z.string().min(1, 'Prepayment text is required.').default('مطابق ضوابط اعتبارسنجی'),
		guaranteeText: z.string().min(1, 'Guarantee text is required.').default('مطابق ضوابط اعتبارسنجی'),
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
					'At least one of minimum or maximum repayment months is required.',
				path: ['minRepaymentMonths'],
			})
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message:
					'At least one of minimum or maximum repayment months is required.',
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
					'Minimum repayment months cannot be greater than maximum repayment months.',
				path: ['minRepaymentMonths'],
			})
		}
	})

export async function createPlanAction(
	prevState: ActionResult<IPlan> | null,
	formData: FormData,
): Promise<ActionResult<IPlan>> {
	const acceptanceStatus =
		(formData.get('acceptanceStatus') as string) || 'ACCEPTING'
	const acceptanceStatusText =
		ACCEPTANCE_STATUS_TEXT_MAP[acceptanceStatus] || 'در حال پذیرش متقاضی'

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
		acceptanceStatus,
		acceptanceStatusText,
		prepaymentText: formData.get('prepaymentText'),
		guaranteeText: formData.get('guaranteeText'),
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
	const acceptanceStatus =
		(formData.get('acceptanceStatus') as string) || 'ACCEPTING'
	const acceptanceStatusText =
		ACCEPTANCE_STATUS_TEXT_MAP[acceptanceStatus] || 'در حال پذیرش متقاضی'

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
		acceptanceStatus,
		acceptanceStatusText,
		prepaymentText: formData.get('prepaymentText'),
		guaranteeText: formData.get('guaranteeText'),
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

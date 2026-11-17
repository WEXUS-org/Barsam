'use server'

import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult, ITrackingResult } from '@/types/api'
import { toLatinDigits } from '@/lib/utils'

function normalizeIranianPhone(phone: string): string {
	const cleaned = toLatinDigits(phone).trim().replace(/\D/g, '')
	if (cleaned.startsWith('09') && cleaned.length === 11) {
		return `+98${cleaned.slice(1)}`
	}
	if (cleaned.startsWith('989') && cleaned.length === 12) {
		return `+${cleaned}`
	}
	if (cleaned.startsWith('9') && cleaned.length === 10) {
		return `+98${cleaned}`
	}
	return phone.trim()
}

const RequestOtpSchema = z.object({
	phone: z.string().regex(/^(?:09|\+989)\d{9}$/, 'Invalid mobile phone number format'),
})

export async function requestApplicationOtpAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const rawData = { phone: toLatinDigits(String(formData.get('phone') || '')) }
	const validated = RequestOtpSchema.safeParse(rawData)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Invalid mobile phone number',
		}
	}

	const normalizedPhone = normalizeIranianPhone(validated.data.phone)

	const { error } = await serverFetch('/applications/request-otp', {
		method: 'POST',
		body: JSON.stringify({ phone: normalizedPhone }),
	})

	if (error) {
		return { success: false, message: error }
	}

	return { success: true, message: 'Verification OTP sent successfully.' }
}

const SubmitApplicationSchema = z.object({
	fullName: z.string().min(3, 'Full name must be at least 3 characters'),
	nationalId: z
		.string()
		.optional()
		.refine((val) => !val || val.length === 10, {
			message: 'National ID must be exactly 10 digits',
		}),
	phone: z.string().regex(/^(?:09|\+989)\d{9}$/, 'Invalid mobile phone number format'),
	requestedAmount: z.coerce.number().positive('Requested amount must be greater than zero'),
	repaymentPeriodMonths: z.coerce.number().int().min(6).max(60).optional(),
	planId: z.string().optional(),
	otpCode: z.string().length(5, 'OTP verification code must be exactly 5 digits'),
	vehicleDetails: z.string().optional(),
	description: z.string().optional(),
})

export async function submitApplicationAction(
	prevState: ActionResult<{ trackingNumber: string }> | null,
	formData: FormData,
): Promise<ActionResult<{ trackingNumber: string }>> {
	const raw = Object.fromEntries(formData.entries())
	if (typeof raw.phone === 'string') raw.phone = toLatinDigits(raw.phone)
	if (typeof raw.nationalId === 'string') raw.nationalId = toLatinDigits(raw.nationalId)
	if (typeof raw.otpCode === 'string') raw.otpCode = toLatinDigits(raw.otpCode)
	if (typeof raw.requestedAmount === 'string')
		raw.requestedAmount = toLatinDigits(raw.requestedAmount)
	if (typeof raw.repaymentPeriodMonths === 'string')
		raw.repaymentPeriodMonths = toLatinDigits(raw.repaymentPeriodMonths)

	const validated = SubmitApplicationSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Invalid application payload',
		}
	}

	const {
		fullName,
		phone,
		nationalId,
		planId,
		otpCode,
		requestedAmount,
		repaymentPeriodMonths,
		vehicleDetails,
		description,
	} = validated.data

	const normalizedPhone = normalizeIranianPhone(phone)

	const notesParts: string[] = []
	if (requestedAmount)
		notesParts.push(`Requested Amount: ${requestedAmount.toLocaleString()} Tomans`)
	if (repaymentPeriodMonths) notesParts.push(`Repayment: ${repaymentPeriodMonths} Months`)
	if (vehicleDetails) notesParts.push(`Vehicle: ${vehicleDetails}`)
	if (description) notesParts.push(`Notes: ${description}`)
	const consolidatedNotes = notesParts.join(' | ')

	const payload: Record<string, unknown> = {
		applicantName: fullName,
		phone: normalizedPhone,
		code: otpCode,
		notes: consolidatedNotes || undefined,
	}

	if (nationalId && nationalId.trim() !== '') {
		payload.nationalId = nationalId.trim()
	}

	if (planId && planId.trim() !== '') {
		payload.planId = planId.trim()
	}

	const { data, error, status } = await serverFetch<any>('/applications/submit', {
		method: 'POST',
		body: JSON.stringify(payload),
	})

	if (error) {
		return { success: false, message: error, status }
	}

	const trackingNumber = data?.trackingNumber || ''
	return {
		success: true,
		data: { trackingNumber },
		message: 'Application submitted successfully.',
	}
}

export async function trackApplicationAction(
	trackingNumber: string,
): Promise<ActionResult<ITrackingResult>> {
	const cleanNumber = toLatinDigits(trackingNumber).trim().toUpperCase()
	if (!cleanNumber || !/^BRS-\d{4}-[A-Z0-9]{4,6}$/.test(cleanNumber)) {
		return { success: false, message: 'Invalid tracking number format (e.g. BRS-1405-XXXXX)' }
	}

	const { data, error, status } = await serverFetch<ITrackingResult>(
		`/applications/track/${cleanNumber}`,
	)

	if (error) {
		return { success: false, message: error, status }
	}

	return { success: true, data: data as ITrackingResult }
}

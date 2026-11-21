'use server'

import { z } from 'zod'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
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

const ContactSchema = z.object({
	fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
	phone: z.string().regex(/^(?:09|\+989)\d{9}$/, 'Invalid phone number format'),
	subject: z.enum(['leasing-plans', 'tracking', 'partnership', 'other']),
	message: z.string().min(5, 'Message must be at least 5 characters').max(2000),
})

export async function submitContactAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = Object.fromEntries(formData.entries())

	// Honeypot bot trap: silently drop bot submissions without hitting backend or SMS gateway
	if (raw.website_hp && String(raw.website_hp).trim() !== '') {
		return {
			success: true,
			message: 'Contact message received successfully.',
		}
	}

	if (typeof raw.phone === 'string') raw.phone = toLatinDigits(raw.phone)
	const validated = ContactSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Invalid form input',
		}
	}

	const normalizedPhone = normalizeIranianPhone(validated.data.phone)

	const { error } = await serverFetch('/contacts', {
		method: 'POST',
		body: JSON.stringify({
			fullName: validated.data.fullName,
			phone: normalizedPhone,
			subject: validated.data.subject,
			message: validated.data.message,
			website_hp: raw.website_hp || '',
		}),
	})

	if (error) {
		return { success: false, message: error }
	}

	return {
		success: true,
		message: 'Contact message received successfully.',
	}
}

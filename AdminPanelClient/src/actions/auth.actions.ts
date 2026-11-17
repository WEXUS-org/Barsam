'use server'

import { revalidatePath } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { z } from 'zod'
import { env } from '@/config/env'
import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'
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

const LoginPasswordSchema = z.object({
	phone: z.string().min(10, 'Invalid phone number format.'),
	password: z.string().min(8, 'Password must be at least 8 characters long.'),
})

interface LoginResultData {
	requires2fa?: boolean
	preAuthToken?: string
	user?: unknown
}

export async function loginPasswordAction(
	prevState: ActionResult<LoginResultData> | null,
	formData: FormData,
): Promise<ActionResult<LoginResultData>> {
	const raw = Object.fromEntries(formData.entries())
	const validated = LoginPasswordSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const normalizedPhone = normalizeIranPhone(validated.data.phone)

	let clientIp = ''
	let clientUa = ''
	try {
		const headersList = await headers()
		clientIp =
			headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
			headersList.get('x-real-ip')?.trim() ||
			''
		clientUa = headersList.get('user-agent')?.trim() || ''
	} catch {}

	try {
		const response = await fetch(
			`${env.INTERNAL_BACKEND_URL}/auth/login/password`,
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json',
					...(clientIp
						? { 'x-forwarded-for': clientIp, 'x-real-ip': clientIp }
						: {}),
					...(clientUa
						? {
								'x-client-user-agent': clientUa,
								'user-agent': clientUa,
							}
						: {}),
				},
				body: JSON.stringify({
					phone: normalizedPhone,
					password: validated.data.password,
				}),
			},
		)

		const body = await response.json()

		if (!response.ok) {
			return {
				success: false,
				message:
					body.message ||
					'Invalid credentials or login attempt rejected.',
			}
		}

		const data = body.data as LoginResultData | undefined

		if (data?.requires2fa) {
			return {
				success: true,
				data: {
					requires2fa: true,
					preAuthToken: data.preAuthToken,
				},
				message: 'Two-factor authentication code required.',
			}
		}

		const setCookieHeader = response.headers.get('set-cookie')
		if (setCookieHeader) {
			const cookieStore = await cookies()
			const sidMatch = setCookieHeader.match(
				new RegExp(`${env.SESSION_COOKIE_NAME}=([^;]+)`),
			)
			if (sidMatch) {
				const rawCookieVal = sidMatch[1]
				const cookieVal = rawCookieVal.startsWith('s%3A')
					? decodeURIComponent(rawCookieVal)
					: rawCookieVal
				cookieStore.set(env.SESSION_COOKIE_NAME, cookieVal, {
					httpOnly: true,
					secure: process.env.NODE_ENV === 'production',
					sameSite: 'lax',
					path: '/',
				})
			}
		}

		return {
			success: true,
			data,
			message: 'Authentication successful.',
		}
	} catch {
		return {
			success: false,
			message: 'Gateway network error occurred during login request.',
		}
	}
}

const Verify2FaSchema = z.object({
	preAuthToken: z.string().min(32, 'Invalid token.'),
	code: z.string().length(5, 'Code must be exactly 5 digits.'),
})

export async function verify2FaAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = Object.fromEntries(formData.entries())
	const validated = Verify2FaSchema.safeParse(raw)

	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	let clientIp = ''
	let clientUa = ''
	try {
		const headersList = await headers()
		clientIp =
			headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
			headersList.get('x-real-ip')?.trim() ||
			''
		clientUa = headersList.get('user-agent')?.trim() || ''
	} catch {}

	try {
		const response = await fetch(
			`${env.INTERNAL_BACKEND_URL}/auth/login/2fa`,
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json',
					...(clientIp
						? { 'x-forwarded-for': clientIp, 'x-real-ip': clientIp }
						: {}),
					...(clientUa
						? {
								'x-client-user-agent': clientUa,
								'user-agent': clientUa,
							}
						: {}),
				},
				body: JSON.stringify({
					preAuthToken: validated.data.preAuthToken,
					code: toLatinDigits(validated.data.code),
				}),
			},
		)

		const body = await response.json()

		if (!response.ok) {
			return {
				success: false,
				message:
					body.message || 'Invalid or expired verification code.',
			}
		}

		const setCookieHeader = response.headers.get('set-cookie')
		if (setCookieHeader) {
			const cookieStore = await cookies()
			const sidMatch = setCookieHeader.match(
				new RegExp(`${env.SESSION_COOKIE_NAME}=([^;]+)`),
			)
			if (sidMatch) {
				const rawCookieVal = sidMatch[1]
				const cookieVal = rawCookieVal.startsWith('s%3A')
					? decodeURIComponent(rawCookieVal)
					: rawCookieVal
				cookieStore.set(env.SESSION_COOKIE_NAME, cookieVal, {
					httpOnly: true,
					secure: process.env.NODE_ENV === 'production',
					sameSite: 'lax',
					path: '/',
				})
			}
		}

		return {
			success: true,
			message: 'Two-factor authentication verified successfully.',
		}
	} catch {
		return {
			success: false,
			message: 'Network error occurred during 2FA verification.',
		}
	}
}

export async function logoutAction(): Promise<void> {
	const cookieStore = await cookies()
	try {
		await fetch(`${env.INTERNAL_BACKEND_URL}/auth/logout`, {
			method: 'POST',
			headers: {
				Cookie: cookieStore.toString(),
			},
		})
	} catch {}
	cookieStore.delete(env.SESSION_COOKIE_NAME)
}

export async function toggle2FaAction(): Promise<
	ActionResult<{ twoFactorEnabled: boolean }>
> {
	const { data, error } = await serverFetch<{ twoFactorEnabled: boolean }>(
		'/auth/2fa/toggle',
		{
			method: 'POST',
		},
	)

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/settings')

	return {
		success: true,
		data: data ?? undefined,
		message: 'Two-factor authentication status updated.',
	}
}

const ChangePasswordSchema = z
	.object({
		oldPassword: z
			.string()
			.min(8, 'Old password must be at least 8 characters.'),
		newPassword: z
			.string()
			.min(8, 'New password must be at least 8 characters.'),
		confirmPassword: z
			.string()
			.min(8, 'Confirm password must be at least 8 characters.'),
		revokeAll: z.boolean().optional(),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: 'New password and confirmation do not match.',
		path: ['confirmPassword'],
	})

export async function changePasswordAction(
	prevState: ActionResult | null,
	formData: FormData,
): Promise<ActionResult> {
	const raw = {
		oldPassword: formData.get('oldPassword'),
		newPassword: formData.get('newPassword'),
		confirmPassword: formData.get('confirmPassword'),
		revokeAll: formData.get('revokeAll') === 'true',
	}

	const validated = ChangePasswordSchema.safeParse(raw)
	if (!validated.success) {
		return {
			success: false,
			message: validated.error.errors[0]?.message || 'Validation error',
			errors: validated.error.flatten().fieldErrors,
		}
	}

	const { error } = await serverFetch('/auth/password/change', {
		method: 'POST',
		body: JSON.stringify({
			oldPassword: validated.data.oldPassword,
			newPassword: validated.data.newPassword,
			revokeAll: validated.data.revokeAll,
		}),
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/settings')

	return { success: true, message: 'Password changed successfully.' }
}

export async function revokeSessionAction(
	sessionId: string,
): Promise<ActionResult> {
	if (!sessionId) {
		return { success: false, message: 'Session ID is required.' }
	}

	const { error } = await serverFetch(`/auth/sessions/${sessionId}`, {
		method: 'DELETE',
	})

	if (error) {
		return { success: false, message: error }
	}

	revalidatePath('/settings')

	return { success: true, message: 'Session revoked successfully.' }
}

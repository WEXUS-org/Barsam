import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export function toLatinDigits(input: string | number): string {
	const str = String(input)
	const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
	const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
	let result = str
	for (let i = 0; i < 10; i++) {
		result = result
			.replaceAll(persianNumbers[i], String(i))
			.replaceAll(arabicNumbers[i], String(i))
	}
	return result
}

export function toPersianDigits(input: string | number): string {
	const str = String(input)
	const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
	return str.replace(/[0-9]/g, (w) => persianNumbers[+w])
}

export function formatPrice(amount: number | string): string {
	const clean =
		typeof amount === 'string'
			? toLatinDigits(amount).replace(/,/g, '')
			: String(amount)
	const num = parseInt(clean, 10)
	if (isNaN(num)) return '۰'
	return new Intl.NumberFormat('fa-IR').format(num)
}

export function formatJalaliDate(
	isoDate: string | Date | null | undefined,
): string {
	if (!isoDate) return '-'
	try {
		const date = new Date(isoDate)
		if (isNaN(date.getTime())) return '-'
		return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		}).format(date)
	} catch {
		return '-'
	}
}

export function formatJalaliDateTime(
	isoDate: string | Date | null | undefined,
): string {
	if (!isoDate) return '-'
	try {
		const date = new Date(isoDate)
		if (isNaN(date.getTime())) return '-'
		return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			year: 'numeric',
			month: 'numeric',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		}).format(date)
	} catch {
		return '-'
	}
}

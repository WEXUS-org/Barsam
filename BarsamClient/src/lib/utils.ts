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

export function formatPrice(amount: number | string): string {
	const clean =
		typeof amount === 'string' ? toLatinDigits(amount).replace(/,/g, '') : String(amount)
	const num = parseInt(clean, 10)
	if (isNaN(num)) return '۰'
	return new Intl.NumberFormat('fa-IR').format(num)
}

export function toPersianDigits(input: string | number): string {
	const str = String(input)
	const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
	return str.replace(/[0-9]/g, (w) => persianNumbers[+w])
}

export function formatJalaliDate(isoDate: string | Date): string {
	try {
		const date = new Date(isoDate)
		return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		}).format(date)
	} catch {
		return ''
	}
}

export function getJalaliDateParts(isoDate: string | Date): {
	day: string
	month: string
	year: string
} {
	try {
		const date = new Date(isoDate)
		const day = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			day: 'numeric',
		}).format(date)
		const month = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			month: 'short',
		}).format(date)
		const year = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
			year: 'numeric',
		}).format(date)
		return { day, month, year }
	} catch {
		return { day: '', month: '', year: '' }
	}
}

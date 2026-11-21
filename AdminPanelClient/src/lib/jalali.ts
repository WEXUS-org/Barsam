import { toPersianDigits } from './utils'

export const JALALI_MONTH_NAMES = [
	'فروردین',
	'اردیبهشت',
	'خرداد',
	'تیر',
	'مرداد',
	'شهریور',
	'مهر',
	'آبان',
	'آذر',
	'دی',
	'بهمن',
	'اسفند',
] as const

/**
 * Checks if a given Jalali year is a leap year (کبیسه)
 * Based on the astronomical 33-year cycle
 */
export function isJalaliLeapYear(jy: number): boolean {
	const cycle = [1, 5, 9, 13, 17, 22, 26, 30]
	const rem = ((jy % 33) + 33) % 33
	return cycle.includes(rem)
}

/**
 * Returns number of days in a specific Jalali year and month
 * Months 1-6: 31 days
 * Months 7-11: 30 days
 * Month 12: 30 days if leap year, otherwise 29 days
 */
export function getDaysInJalaliMonth(jy: number, jm: number): number {
	if (jm >= 1 && jm <= 6) return 31
	if (jm >= 7 && jm <= 11) return 30
	if (jm === 12) return isJalaliLeapYear(jy) ? 30 : 29
	return 30
}

/**
 * Converts Gregorian date (year, month 1-12, day 1-31) to Jalali (jy, jm, jd)
 * Canonical algorithm by Kazimierz M. Borkowski
 */
export function gregorianToJalali(
	gy: number,
	gm: number,
	gd: number,
): { jy: number; jm: number; jd: number } {
	const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
	let jy = gy <= 1600 ? 0 : 979
	gy -= gy <= 1600 ? 621 : 1600
	const gy2 = gm > 2 ? gy + 1 : gy
	let days =
		365 * gy +
		Math.floor((gy2 + 3) / 4) -
		Math.floor((gy2 + 99) / 100) +
		Math.floor((gy2 + 399) / 400) -
		80 +
		gd +
		g_d_m[gm - 1]
	jy += 33 * Math.floor(days / 12053)
	days %= 12053
	jy += 4 * Math.floor(days / 1461)
	days %= 1461
	jy += Math.floor((days - 1) / 365)
	if (days > 365) days = (days - 1) % 365
	const jm =
		days < 186
			? 1 + Math.floor(days / 31)
			: 7 + Math.floor((days - 186) / 30)
	const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30)

	return { jy, jm, jd }
}

/**
 * Converts Jalali date (jy, jm 1-12, jd 1-31) to Gregorian (gy, gm, gd)
 */
export function jalaliToGregorian(
	jy: number,
	jm: number,
	jd: number,
): { gy: number; gm: number; gd: number } {
	let gy = jy <= 979 ? 621 : 1600
	jy -= jy <= 979 ? 0 : 979
	let days =
		365 * jy +
		Math.floor(jy / 33) * 8 +
		Math.floor(((jy % 33) + 3) / 4) +
		78 +
		jd +
		(jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186)
	gy += 400 * Math.floor(days / 146097)
	days %= 146097
	if (days > 36524) {
		gy += 100 * Math.floor(--days / 36524)
		days %= 36524
		if (days >= 365) days++
	}
	gy += 4 * Math.floor(days / 1461)
	days %= 1461
	gy += Math.floor((days - 1) / 365)
	if (days > 365) days = (days - 1) % 365
	const gd_temp = days + 1
	const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0
	const sal_a = [
		0,
		31,
		isLeap ? 29 : 28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31,
	]
	let gm = 0
	let gd = gd_temp
	for (gm = 1; gm <= 12; gm++) {
		const v = sal_a[gm]
		if (gd <= v) break
		gd -= v
	}

	return { gy, gm, gd }
}

/**
 * Returns current today's date in Jalali
 */
export function getTodayJalali(): { jy: number; jm: number; jd: number } {
	const now = new Date()
	return gregorianToJalali(
		now.getFullYear(),
		now.getMonth() + 1,
		now.getDate(),
	)
}

/**
 * Converts ISO 8601 string (e.g. "2026-09-30" or full ISO) to Jalali date
 */
export function isoToJalali(
	isoString?: string | null,
): { jy: number; jm: number; jd: number } | null {
	if (!isoString) return null
	const clean = isoString.trim().split('T')[0]
	const parts = clean.split('-')
	if (parts.length < 3) return null

	const gy = parseInt(parts[0], 10)
	const gm = parseInt(parts[1], 10)
	const gd = parseInt(parts[2], 10)

	if (isNaN(gy) || isNaN(gm) || isNaN(gd)) return null
	return gregorianToJalali(gy, gm, gd)
}

/**
 * Converts Jalali date (jy, jm, jd) to standard ISO string "YYYY-MM-DD"
 */
export function jalaliToIso(jy: number, jm: number, jd: number): string {
	const { gy, gm, gd } = jalaliToGregorian(jy, jm, jd)
	const pad = (n: number) => String(n).padStart(2, '0')
	return `${gy}-${pad(gm)}-${pad(gd)}`
}

/**
 * Alias for jalaliToIso
 */
export function jalaliToIsoDate(jy: number, jm: number, jd: number): string {
	return jalaliToIso(jy, jm, jd)
}

/**
 * Formats a Jalali date into standard Persian readable string
 * format:
 * - 'long': "۴ فروردین ۱۴۰۴"
 * - 'numeric': "۱۴۰۴/۰۱/۰۴"
 */
export function formatJalaliDisplay(
	jy: number,
	jm: number,
	jd: number,
	format: 'long' | 'numeric' = 'long',
): string {
	const pad = (n: number) => String(n).padStart(2, '0')
	if (format === 'numeric') {
		return toPersianDigits(`${jy}/${pad(jm)}/${pad(jd)}`)
	}

	const monthName = JALALI_MONTH_NAMES[jm - 1] || ''
	return `${toPersianDigits(jd)} ${monthName} ${toPersianDigits(jy)}`
}

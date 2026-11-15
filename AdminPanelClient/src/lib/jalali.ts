/**
 * Lightweight standard Jalali-Gregorian date converter algorithms.
 * Zero external dependencies.
 */

export function jalaliToGregorian(
	jy: number,
	jm: number,
	jd: number,
): [number, number, number] {
	jy += 1595
	let days =
		-355668 +
		365 * jy +
		Math.floor(jy / 33) * 8 +
		Math.floor(((jy % 33) + 3) / 4) +
		jd +
		(jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186)
	let gy = 400 * Math.floor(days / 146097)
	days %= 146097
	if (days > 36524) {
		days--
		gy += 100 * Math.floor(days / 36524)
		days %= 36524
		if (days >= 365) days++
	}
	gy += 4 * Math.floor(days / 1461)
	days %= 1461
	if (days > 365) {
		gy += Math.floor((days - 1) / 365)
		days = (days - 1) % 365
	}
	let gd = days + 1
	const salG = [
		0,
		31,
		(gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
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
	for (gm = 0; gm <= 12 && gd > salG[gm]; gm++) {
		gd -= salG[gm]
	}
	return [gy, gm, gd]
}

export function gregorianToJalali(
	gy: number,
	gm: number,
	gd: number,
): [number, number, number] {
	const gDM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
	let gy2 = gm > 2 ? gy + 1 : gy
	let days =
		355666 +
		365 * gy +
		Math.floor((gy2 + 3) / 4) -
		Math.floor((gy2 + 99) / 100) +
		Math.floor((gy2 + 399) / 400) +
		gd +
		gDM[gm - 1]
	let jy = -1595 + 33 * Math.floor(days / 12053)
	days %= 12053
	jy += 4 * Math.floor(days / 1461)
	days %= 1461
	if (days > 365) {
		jy += Math.floor((days - 1) / 365)
		days = (days - 1) % 365
	}
	let jm =
		days < 186
			? 1 + Math.floor(days / 31)
			: 7 + Math.floor((days - 186) / 30)
	let jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30)
	return [jy, jm, jd]
}

export function jalaliToIsoDate(jy: number, jm: number, jd: number): string {
	const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd)
	const y = String(gy).padStart(4, '0')
	const m = String(gm).padStart(2, '0')
	const d = String(gd).padStart(2, '0')
	return `${y}-${m}-${d}`
}

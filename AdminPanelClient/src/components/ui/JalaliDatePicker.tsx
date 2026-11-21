'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Calendar, X, ChevronDown } from 'lucide-react'
import {
	JALALI_MONTH_NAMES,
	getDaysInJalaliMonth,
	getTodayJalali,
	isoToJalali,
	jalaliToIso,
	formatJalaliDisplay,
} from '@/lib/jalali'
import { toPersianDigits, cn } from '@/lib/utils'
import { Portal } from './Portal'

export interface JalaliDatePickerProps {
	value?: string // Standard ISO string "YYYY-MM-DD"
	onChange: (isoDate: string) => void
	placeholder?: string
	title?: string
	disabled?: boolean
	disableFuture?: boolean
	className?: string
	triggerClassName?: string
	id?: string
}

const ITEM_HEIGHT = 48
const VISIBLE_COUNT = 3
const CONTAINER_HEIGHT = ITEM_HEIGHT * VISIBLE_COUNT // 144px

interface WheelColumnProps<T> {
	items: T[]
	selectedIndex: number
	onSelect: (index: number) => void
	renderItem: (item: T, isSelected: boolean) => React.ReactNode
	ariaLabel: string
}

function WheelColumn<T>({
	items,
	selectedIndex,
	onSelect,
	renderItem,
	ariaLabel,
}: WheelColumnProps<T>) {
	const scrollRef = useRef<HTMLDivElement>(null)
	const isManualScrolling = useRef(false)
	const scrollTimeout = useRef<NodeJS.Timeout | null>(null)

	// Scroll to position when selectedIndex changes externally
	useEffect(() => {
		if (isManualScrolling.current) return
		const el = scrollRef.current
		if (el) {
			const targetScroll = selectedIndex * ITEM_HEIGHT
			if (Math.abs(el.scrollTop - targetScroll) > 2) {
				el.scrollTo({ top: targetScroll, behavior: 'smooth' })
			}
		}
	}, [selectedIndex])

	// Handle scroll snap detection
	const handleScroll = useCallback(() => {
		const el = scrollRef.current
		if (!el) return

		isManualScrolling.current = true
		if (scrollTimeout.current) clearTimeout(scrollTimeout.current)

		scrollTimeout.current = setTimeout(() => {
			const currentScroll = el.scrollTop
			const calculatedIndex = Math.round(currentScroll / ITEM_HEIGHT)
			const clampedIndex = Math.max(
				0,
				Math.min(items.length - 1, calculatedIndex),
			)

			if (clampedIndex !== selectedIndex) {
				onSelect(clampedIndex)
			}
			isManualScrolling.current = false
		}, 80)
	}, [items.length, onSelect, selectedIndex])

	const handleItemClick = (index: number) => {
		const el = scrollRef.current
		if (el) {
			el.scrollTo({ top: index * ITEM_HEIGHT, behavior: 'smooth' })
		}
		onSelect(index)
	}

	return (
		<div className="relative flex-1 h-[144px] overflow-hidden select-none">
			<div
				ref={scrollRef}
				onScroll={handleScroll}
				className="h-full overflow-y-scroll custom-scrollbar scroll-snap-y-mandatory touch-pan-y"
				style={{
					scrollSnapType: 'y mandatory',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
				}}
				role="listbox"
				aria-label={ariaLabel}
			>
				{/* Top padding to center first item */}
				<div style={{ height: ITEM_HEIGHT }} aria-hidden="true" />

				{items.map((item, idx) => {
					const isSelected = idx === selectedIndex
					return (
						<div
							key={idx}
							onClick={() => handleItemClick(idx)}
							style={{
								height: ITEM_HEIGHT,
								scrollSnapAlign: 'center',
							}}
							className={`flex items-center justify-center cursor-pointer transition-all duration-150 ${
								isSelected
									? 'font-extrabold text-base sm:text-lg text-[#0B132B]'
									: 'font-medium text-xs sm:text-sm text-gray-400 hover:text-gray-700'
							}`}
							role="option"
							aria-selected={isSelected}
						>
							{renderItem(item, isSelected)}
						</div>
					)
				})}

				{/* Bottom padding to center last item */}
				<div style={{ height: ITEM_HEIGHT }} aria-hidden="true" />
			</div>
		</div>
	)
}

export function JalaliDatePicker({
	value,
	onChange,
	placeholder = 'انتخاب تاریخ...',
	title = 'تاریخ مورد نظر خود را انتخاب کنید',
	disabled = false,
	disableFuture = false,
	className = '',
	triggerClassName = '',
	id,
}: JalaliDatePickerProps) {
	const [isOpen, setIsOpen] = useState(false)

	// Parsed or default Jalali date values
	const initialJalali = value ? isoToJalali(value) : null
	const today = useMemo(() => getTodayJalali(), [])

	const [tempYear, setTempYear] = useState<number>(() => {
		if (initialJalali) {
			if (disableFuture && initialJalali.jy > today.jy) return today.jy
			return initialJalali.jy
		}
		return today.jy
	})
	const [tempMonth, setTempMonth] = useState<number>(() => {
		if (initialJalali) {
			if (disableFuture && initialJalali.jy === today.jy && initialJalali.jm > today.jm) {
				return today.jm
			}
			return initialJalali.jm
		}
		return today.jm
	})
	const [tempDay, setTempDay] = useState<number>(() => {
		if (initialJalali) {
			if (
				disableFuture &&
				initialJalali.jy === today.jy &&
				initialJalali.jm === today.jm &&
				initialJalali.jd > today.jd
			) {
				return today.jd
			}
			return initialJalali.jd
		}
		return today.jd
	})

	// Available years list
	const availableYears = useMemo(() => {
		const list: number[] = []
		const maxYear = disableFuture ? today.jy : 1415
		for (let y = 1390; y <= maxYear; y++) {
			list.push(y)
		}
		return list
	}, [disableFuture, today.jy])

	// Available months list
	const availableMonths = useMemo(() => {
		if (disableFuture && tempYear === today.jy) {
			return JALALI_MONTH_NAMES.slice(0, today.jm)
		}
		return JALALI_MONTH_NAMES
	}, [disableFuture, tempYear, today.jy, today.jm])

	// Calculate maximum days in selected month & year
	const maxDaysInMonth = getDaysInJalaliMonth(tempYear, tempMonth)
	const maxAllowedDay = useMemo(() => {
		if (disableFuture && tempYear === today.jy && tempMonth === today.jm) {
			return Math.min(today.jd, maxDaysInMonth)
		}
		return maxDaysInMonth
	}, [disableFuture, tempYear, tempMonth, today.jy, today.jm, today.jd, maxDaysInMonth])

	const daysList = useMemo(() => {
		return Array.from({ length: maxAllowedDay }, (_, i) => i + 1)
	}, [maxAllowedDay])

	// Keep temp states synced when opening or when value changes
	useEffect(() => {
		if (value) {
			const parsed = isoToJalali(value)
			if (parsed) {
				let y = parsed.jy
				if (disableFuture && y > today.jy) y = today.jy

				let m = parsed.jm
				if (disableFuture && y === today.jy && m > today.jm) m = today.jm

				const maxD = getDaysInJalaliMonth(y, m)
				let d = parsed.jd
				if (disableFuture && y === today.jy && m === today.jm && d > today.jd) {
					d = today.jd
				} else if (d > maxD) {
					d = maxD
				}

				setTempYear(y)
				setTempMonth(m)
				setTempDay(d)
			}
		} else {
			setTempYear(today.jy)
			setTempMonth(today.jm)
			setTempDay(today.jd)
		}
	}, [value, isOpen, disableFuture, today])

	// Clamp selected month if tempYear changes to current year
	useEffect(() => {
		if (disableFuture && tempYear === today.jy && tempMonth > today.jm) {
			setTempMonth(today.jm)
		}
	}, [disableFuture, tempYear, today.jy, today.jm, tempMonth])

	// Clamp selected day if month changes and day exceeds max allowed
	useEffect(() => {
		if (tempDay > maxAllowedDay) {
			setTempDay(maxAllowedDay)
		}
	}, [maxAllowedDay, tempDay])

	// Escape key dismissal
	useEffect(() => {
		if (!isOpen) return
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.stopPropagation()
				e.stopImmediatePropagation()
				setIsOpen(false)
			}
		}
		window.addEventListener('keydown', handleKeyDown, true)
		return () => window.removeEventListener('keydown', handleKeyDown, true)
	}, [isOpen])

	const handleOpen = () => {
		if (disabled) return
		setIsOpen(true)
	}

	const handleConfirm = () => {
		const safeDay = Math.min(tempDay, maxAllowedDay)
		const safeMonth = Math.min(tempMonth, availableMonths.length)
		const iso = jalaliToIso(tempYear, safeMonth, safeDay)

		if (disableFuture) {
			const selectedDate = new Date(iso)
			const todayDate = new Date()
			todayDate.setHours(23, 59, 59, 999)
			if (selectedDate.getTime() > todayDate.getTime()) {
				return
			}
		}

		onChange(iso)
		setIsOpen(false)
	}

	const handleSetToday = () => {
		setTempYear(today.jy)
		setTempMonth(today.jm)
		setTempDay(today.jd)
	}

	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation()
		onChange('')
	}

	// Display string for input trigger
	const displayValue = initialJalali
		? formatJalaliDisplay(
				initialJalali.jy,
				initialJalali.jm,
				initialJalali.jd,
				'numeric',
			)
		: ''

	const yearIndex = Math.max(0, availableYears.indexOf(tempYear))
	const monthIndex = Math.max(
		0,
		Math.min(availableMonths.length - 1, tempMonth - 1),
	)
	const dayIndex = Math.max(
		0,
		Math.min(daysList.length - 1, tempDay - 1),
	)

	return (
		<div className={`relative ${className}`}>
			{/* Trigger Input */}
			<div
				id={id}
				onClick={handleOpen}
				className={cn(
					'flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-all cursor-pointer select-none text-xs min-h-[42px]',
					disabled
						? 'bg-slate-100 border-gray-200 opacity-50 cursor-not-allowed'
						: isOpen
							? 'border-[#0B132B] ring-2 ring-[#0B132B]/15 bg-white'
							: 'border-gray-200 bg-white hover:border-[#0B132B]/40 text-[#0B132B]',
					triggerClassName,
				)}
			>
				<div className="flex items-center gap-2 truncate">
					<Calendar className="w-4 h-4 text-gray-400 shrink-0" />
					{displayValue ? (
						<span className="font-bold text-[#0B132B] font-mono text-xs">
							{displayValue}
						</span>
					) : (
						<span className="text-gray-400">
							{placeholder}
						</span>
					)}
				</div>

				<div className="flex items-center gap-1 shrink-0">
					{displayValue && !disabled && (
						<button
							type="button"
							onClick={handleClear}
							className="p-1 text-gray-400 hover:text-red-500 rounded-full transition-colors"
							title="پاک کردن تاریخ"
							aria-label="پاک کردن"
						>
							<X className="w-3.5 h-3.5" />
						</button>
					)}
					<ChevronDown className="w-3.5 h-3.5 text-gray-400" />
				</div>
			</div>

			{/* Modal / Bottom Sheet */}
			{isOpen && (
				<Portal>
					<div
						className="fixed inset-0 w-screen h-screen flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-black/40 backdrop-blur-md transition-opacity"
						style={{ zIndex: 999999 }}
						onClick={() => setIsOpen(false)}
					>
						{/* Modal / Bottom Sheet Card */}
						<div
							className="relative w-full max-w-sm sm:max-w-md bg-white rounded-t-[32px] sm:rounded-[28px] border border-gray-100 shadow-2xl p-6 flex flex-col"
							onClick={(e) => e.stopPropagation()}
							role="dialog"
							aria-modal="true"
						>
							{/* Top drag handle indicator for mobile */}
							<div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-4" />

							{/* Title & Close */}
							<div className="flex items-center justify-between mb-6">
								<h3 className="text-sm sm:text-base font-bold text-[#0B132B] text-start">
									{title}
								</h3>
								<button
									type="button"
									onClick={() => setIsOpen(false)}
									className="text-gray-400 hover:text-[#0B132B] p-1 rounded-lg transition-colors"
									aria-label="بستن"
								>
									<X className="w-4 h-4" />
								</button>
							</div>

							{/* 3-Column Drum/Wheel Container with Horizontal Selection Borders */}
							<div className="relative my-2 py-1 overflow-hidden">
								{/* Top and bottom subtle gradient fades for iOS drum depth */}
								<div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-white to-transparent pointer-events-none z-20" />
								<div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none z-20" />

								{/* The selection zone with subtle highlight and sleek accent borders */}
								<div
									className="absolute start-0 end-0 top-[48px] h-[48px] border-y-2 border-[#0B132B]/80 bg-[#0B132B]/[0.02] pointer-events-none z-10"
									style={{ height: ITEM_HEIGHT }}
								/>

								{/* 3 Columns in LTR order: Year (left), Month (center), Day (right) */}
								{/* When viewed in RTL, Day is on right, Month in middle, Year on left */}
								<div
									dir="ltr"
									className="flex items-center justify-between gap-1 text-center"
								>
									{/* 1. Year Column (سال - سمت چپ) */}
									<WheelColumn
										items={availableYears}
										selectedIndex={yearIndex}
										onSelect={(idx) =>
											setTempYear(availableYears[idx])
										}
										renderItem={(y) => (
											<span>{toPersianDigits(y)}</span>
										)}
										ariaLabel="انتخاب سال"
									/>

									{/* 2. Month Column (ماه - مرکز) */}
									<WheelColumn
										items={
											availableMonths as unknown as string[]
										}
										selectedIndex={monthIndex}
										onSelect={(idx) =>
											setTempMonth(idx + 1)
										}
										renderItem={(m) => <span>{m}</span>}
										ariaLabel="انتخاب ماه"
									/>

									{/* 3. Day Column (روز - سمت راست) */}
									<WheelColumn
										items={daysList}
										selectedIndex={dayIndex}
										onSelect={(idx) =>
											setTempDay(daysList[idx])
										}
										renderItem={(d) => (
											<span>{toPersianDigits(d)}</span>
										)}
										ariaLabel="انتخاب روز"
									/>
								</div>
							</div>

							{/* Bottom Action Row: "امروز" on right/start, "تایید" on left/end */}
							<div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-100">
								<button
									type="button"
									onClick={handleSetToday}
									className="px-4 py-3 text-xs sm:text-sm font-bold text-[#0B132B] hover:text-[#C59B27] transition-colors select-none min-h-[44px]"
								>
									امروز
								</button>

								<button
									type="button"
									onClick={handleConfirm}
									className="flex-1 max-w-[200px] flex items-center justify-center py-3 px-6 rounded-2xl bg-[#0B132B] hover:bg-[#0B132B]/90 text-white font-bold text-xs sm:text-sm shadow-md active:scale-[0.98] transition-all min-h-[44px]"
								>
									تایید
								</button>
							</div>
						</div>
					</div>
				</Portal>
			)}
		</div>
	)
}

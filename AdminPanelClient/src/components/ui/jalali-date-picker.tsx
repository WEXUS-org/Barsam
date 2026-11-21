'use client'

import React from 'react'
import { Calendar } from 'lucide-react'

export interface JalaliDateFilterProps {
	startDate?: string
	endDate?: string
	onChange: (startDate?: string, endDate?: string) => void
}

export function JalaliDateFilter({
	startDate,
	endDate,
	onChange,
}: JalaliDateFilterProps) {
	const handlePreset = (preset: 'today' | '7days' | '30days' | 'all') => {
		const now = new Date()
		if (preset === 'all') {
			onChange(undefined, undefined)
			return
		}

		if (preset === 'today') {
			const start = new Date(now)
			start.setHours(0, 0, 0, 0)
			const end = new Date(now)
			end.setHours(23, 59, 59, 999)
			onChange(start.toISOString(), end.toISOString())
			return
		}

		if (preset === '7days') {
			const start = new Date(now)
			start.setDate(start.getDate() - 7)
			start.setHours(0, 0, 0, 0)
			const end = new Date(now)
			end.setHours(23, 59, 59, 999)
			onChange(start.toISOString(), end.toISOString())
			return
		}

		if (preset === '30days') {
			const start = new Date(now)
			start.setDate(start.getDate() - 30)
			start.setHours(0, 0, 0, 0)
			const end = new Date(now)
			end.setHours(23, 59, 59, 999)
			onChange(start.toISOString(), end.toISOString())
			return
		}
	}

	const isPresetActive = (preset: 'today' | '7days' | '30days' | 'all') => {
		if (preset === 'all' && !startDate && !endDate) return true
		if (!startDate || !endDate) return false
		const now = new Date()
		const s = new Date(startDate)
		const diffDays = Math.round(
			(now.getTime() - s.getTime()) / (1000 * 60 * 60 * 24),
		)

		if (preset === 'today' && diffDays <= 1) return true
		if (preset === '7days' && diffDays >= 6 && diffDays <= 8) return true
		if (preset === '30days' && diffDays >= 28 && diffDays <= 32) return true
		return false
	}

	return (
		<div className="flex flex-wrap items-center gap-1.5">
			<div className="flex items-center gap-1 text-xs text-gray-500 me-1">
				<Calendar className="h-4 w-4" />
				<span>بازه زمانی:</span>
			</div>
			<button
				type="button"
				onClick={() => handlePreset('all')}
				className={`min-h-[44px] min-w-[44px] rounded-xl px-3 py-1.5 text-xs font-medium transition ${
					isPresetActive('all')
						? 'bg-[#0B132B] text-white shadow-sm'
						: 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
				}`}
			>
				کل پرونده‌ها
			</button>
			<button
				type="button"
				onClick={() => handlePreset('today')}
				className={`min-h-[44px] min-w-[44px] rounded-xl px-3 py-1.5 text-xs font-medium transition ${
					isPresetActive('today')
						? 'bg-[#0B132B] text-white shadow-sm'
						: 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
				}`}
			>
				امروز
			</button>
			<button
				type="button"
				onClick={() => handlePreset('7days')}
				className={`min-h-[44px] min-w-[44px] rounded-xl px-3 py-1.5 text-xs font-medium transition ${
					isPresetActive('7days')
						? 'bg-[#0B132B] text-white shadow-sm'
						: 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
				}`}
			>
				۷ روز گذشته
			</button>
			<button
				type="button"
				onClick={() => handlePreset('30days')}
				className={`min-h-[44px] min-w-[44px] rounded-xl px-3 py-1.5 text-xs font-medium transition ${
					isPresetActive('30days')
						? 'bg-[#0B132B] text-white shadow-sm'
						: 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
				}`}
			>
				۳۰ روز گذشته
			</button>
		</div>
	)
}

export { JalaliDatePicker } from './JalaliDatePicker'
export type { JalaliDatePickerProps } from './JalaliDatePicker'

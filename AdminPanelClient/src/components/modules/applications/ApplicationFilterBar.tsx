'use client'

import React, { useTransition } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { JalaliDateFilter } from '@/components/ui/jalali-date-picker'
import { ExcelExportButton } from './ExcelExportButton'

const statusTabs = [
	{ id: '', label: 'همه وضعیت‌ها' },
	{ id: 'SUBMITTED', label: 'ثبت شده' },
	{ id: 'IN_REVIEW', label: 'در حال بررسی' },
	{ id: 'APPROVED', label: 'تایید شده' },
	{ id: 'REJECTED', label: 'رد شده' },
	{ id: 'CANCELLED', label: 'لغو شده' },
]

export function ApplicationFilterBar() {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const [, startTransition] = useTransition()

	const currentStatus = searchParams.get('status') || ''
	const currentSearch = searchParams.get('search') || ''
	const currentStartDate = searchParams.get('startDate') || ''
	const currentEndDate = searchParams.get('endDate') || ''

	const updateQuery = (updates: Record<string, string | undefined>) => {
		const params = new URLSearchParams(searchParams.toString())
		Object.entries(updates).forEach(([key, value]) => {
			if (value) {
				params.set(key, value)
			} else {
				params.delete(key)
			}
		})
		// Reset page on filter change
		params.set('page', '1')

		startTransition(() => {
			router.push(`${pathname}?${params.toString()}`)
		})
	}

	return (
		<div className="space-y-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
			{/* Top Bar: Search + Export Button */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="relative flex-1">
					<input
						type="text"
						value={currentSearch}
						onChange={(e) =>
							updateQuery({ search: e.target.value || undefined })
						}
						placeholder="جستجو بر اساس نام متقاضی، شماره تماس، کد پیگیری..."
						className="block w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#F8FAFC] px-4 py-2.5 pe-10 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
					/>
					{currentSearch ? (
						<button
							type="button"
							onClick={() => updateQuery({ search: undefined })}
							className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center absolute end-1 top-0 text-gray-400 hover:text-gray-600"
							aria-label="پاک کردن جستجو"
						>
							<X className="h-4 w-4" />
						</button>
					) : (
						<Search className="pointer-events-none absolute end-3 top-3.5 h-4 w-4 text-gray-400" />
					)}
				</div>

				<div className="flex items-center gap-2">
					<ExcelExportButton
						searchParams={{
							status: currentStatus || undefined,
							search: currentSearch || undefined,
							startDate: currentStartDate || undefined,
							endDate: currentEndDate || undefined,
						}}
					/>
				</div>
			</div>

			{/* Middle Bar: Horizontally scrollable status tabs */}
			<div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
				{statusTabs.map((tab) => {
					const isActive = currentStatus === tab.id
					return (
						<button
							key={tab.id}
							type="button"
							onClick={() =>
								updateQuery({ status: tab.id || undefined })
							}
							className={`min-h-[44px] whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition ${
								isActive
									? 'bg-[#0B132B] text-white shadow-sm'
									: 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B]'
							}`}
						>
							{tab.label}
						</button>
					)
				})}
			</div>

			{/* Bottom Bar: Jalali Date Filter Presets */}
			<div className="border-t border-gray-100 pt-3">
				<JalaliDateFilter
					startDate={currentStartDate}
					endDate={currentEndDate}
					onChange={(start, end) =>
						updateQuery({
							startDate: start,
							endDate: end,
						})
					}
				/>
			</div>
		</div>
	)
}

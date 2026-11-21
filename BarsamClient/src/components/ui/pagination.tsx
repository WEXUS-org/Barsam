'use client'

import React from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import { toPersianDigits } from '@/lib/utils'

export interface PaginationProps {
	currentPage: number
	totalPages: number
	onPageChange: (page: number) => void
}

export function Pagination({
	currentPage,
	totalPages,
	onPageChange,
}: PaginationProps) {
	if (totalPages <= 1) return null

	const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
	const visiblePages = pages.filter(
		(p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1,
	)

	return (
		<nav
			aria-label="صفحه‌بندی"
			className="flex items-center justify-between border-t border-outline-variant/60 pt-6 mt-8 w-full select-none"
		>
			{/* Mobile Compact View */}
			<div className="flex w-full items-center justify-between sm:hidden">
				<button
					type="button"
					onClick={() => onPageChange(currentPage - 1)}
					disabled={currentPage <= 1}
					className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/90 px-3 py-2 text-xs font-semibold text-primary shadow-crystal transition hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
				>
					<ChevronRight className="h-4 w-4 text-secondary" />
					<span>قبلی</span>
				</button>
				<span className="text-xs font-medium text-text-muted">
					صفحه {toPersianDigits(currentPage)} از{' '}
					{toPersianDigits(totalPages)}
				</span>
				<button
					type="button"
					onClick={() => onPageChange(currentPage + 1)}
					disabled={currentPage >= totalPages}
					className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/90 px-3 py-2 text-xs font-semibold text-primary shadow-crystal transition hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
				>
					<span>بعدی</span>
					<ChevronLeft className="h-4 w-4 text-secondary" />
				</button>
			</div>

			{/* Desktop Full View */}
			<div className="hidden sm:flex sm:w-full sm:items-center sm:justify-between">
				<p className="text-xs font-medium text-text-muted">
					نمایش صفحه {toPersianDigits(currentPage)} از{' '}
					{toPersianDigits(totalPages)}
				</p>
				<div className="flex items-center gap-1.5">
					<button
						type="button"
						onClick={() => onPageChange(currentPage - 1)}
						disabled={currentPage <= 1}
						className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-slate-200/90 bg-white/90 text-primary shadow-crystal transition hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
						aria-label="صفحه قبلی"
					>
						<ChevronRight className="h-4 w-4 text-secondary" />
					</button>

					{visiblePages.map((page, idx) => {
						const prev = visiblePages[idx - 1]
						const showEllipsis = prev && page - prev > 1

						return (
							<React.Fragment key={page}>
								{showEllipsis && (
									<span className="px-2 text-xs text-text-muted/60">
										...
									</span>
								)}
								<button
									type="button"
									onClick={() => onPageChange(page)}
									className={`min-h-[44px] min-w-[44px] rounded-2xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
										page === currentPage
											? 'bg-primary text-white shadow-[0_4px_12px_rgba(11,19,43,0.25)]'
											: 'border border-slate-200/90 bg-white/90 text-primary hover:bg-white shadow-crystal'
									}`}
								>
									{toPersianDigits(page)}
								</button>
							</React.Fragment>
						)
					})}

					<button
						type="button"
						onClick={() => onPageChange(currentPage + 1)}
						disabled={currentPage >= totalPages}
						className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-slate-200/90 bg-white/90 text-primary shadow-crystal transition hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
						aria-label="صفحه بعدی"
					>
						<ChevronLeft className="h-4 w-4 text-secondary" />
					</button>
				</div>
			</div>
		</nav>
	)
}

export interface ClientPaginationProps {
	currentPage: number
	totalPages: number
}

export function ClientPagination({
	currentPage,
	totalPages,
}: ClientPaginationProps) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	const handlePageChange = (page: number) => {
		const params = new URLSearchParams(
			searchParams ? searchParams.toString() : '',
		)
		params.set('page', String(page))
		router.push(`${pathname}?${params.toString()}`)
	}

	return (
		<Pagination
			currentPage={currentPage}
			totalPages={totalPages}
			onPageChange={handlePageChange}
		/>
	)
}

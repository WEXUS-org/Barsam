'use client'

import * as React from 'react'
import Link from 'next/link'

interface PlanFilterTabsProps {
	currentCategory?: string
}

const CATEGORIES = [
	{ key: '', label: 'همه طرح‌ها' },
	{ key: 'VEHICLE_LEASING', label: 'لیزینگ خودروهای سواری' },
	{ key: 'WORKING_CAPITAL', label: 'سرمایه در گردش' },
	{ key: 'COMMERCIAL_VEHICLE', label: 'خودروهای کار و تجاری' },
	{ key: 'OTHER', label: 'طرح‌های اختصاصی' },
]

export function PlanFilterTabs({ currentCategory = '' }: PlanFilterTabsProps) {
	return (
		<div className="w-full max-w-full min-w-0 overflow-x-auto no-scrollbar py-2 px-1">
			<div className="inline-flex min-w-full items-center justify-start sm:justify-center gap-2">
				{CATEGORIES.map((cat) => {
					const isSelected = (currentCategory || '') === cat.key
					const href = cat.key ? `/plans?category=${cat.key}` : '/plans'

					return (
						<Link
							key={cat.key}
							href={href}
							className={`inline-flex shrink-0 items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-medium transition-all select-none border whitespace-nowrap ${
								isSelected
									? 'bg-primary text-on-primary border-primary shadow-sm'
									: 'bg-surface text-primary border-outline-variant/60 hover:bg-surface-container-low'
							}`}
						>
							{cat.label}
						</Link>
					)
				})}
			</div>
		</div>
	)
}

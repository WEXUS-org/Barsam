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
		<div className="w-full flex items-center justify-start sm:justify-center overflow-x-auto no-scrollbar whitespace-nowrap gap-2 py-2 px-1">
			{CATEGORIES.map((cat) => {
				const isSelected = (currentCategory || '') === cat.key
				const href = cat.key ? `/plans?category=${cat.key}` : '/plans'

				return (
					<Link
						key={cat.key}
						href={href}
						className={`inline-flex items-center justify-center min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-medium transition-all select-none border ${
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
	)
}

import React from 'react'
import { LucideIcon } from 'lucide-react'
import { toPersianDigits } from '@/lib/utils'

interface KpiCardProps {
	title: string
	value: number | string
	icon: LucideIcon
	description?: string
	color?: 'blue' | 'emerald' | 'amber' | 'purple' | 'gold'
}

export function KpiCard({
	title,
	value,
	icon: Icon,
	description,
	color = 'blue',
}: KpiCardProps) {
	const colorStyles = {
		blue: 'bg-blue-50 text-blue-600',
		emerald: 'bg-emerald-50 text-emerald-600',
		amber: 'bg-amber-50 text-amber-600',
		purple: 'bg-purple-50 text-purple-600',
		gold: 'bg-[#FBF5E6] text-[#C59B27]',
	}

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
			<div className="flex items-center justify-between">
				<div>
					<p className="text-xs font-medium text-gray-500">{title}</p>
					<h3 className="mt-2 text-2xl font-extrabold text-[#0B132B]">
						{typeof value === 'number'
							? toPersianDigits(value)
							: value}
					</h3>
					{description && (
						<p className="mt-1 text-[11px] text-gray-400">
							{description}
						</p>
					)}
				</div>
				<div
					className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colorStyles[color]}`}
				>
					<Icon className="h-6 w-6" />
				</div>
			</div>
		</div>
	)
}

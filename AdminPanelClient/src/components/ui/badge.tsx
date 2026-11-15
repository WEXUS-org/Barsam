import React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	variant?:
		'default' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'
}

export function Badge({
	className,
	variant = 'default',
	children,
	...props
}: BadgeProps) {
	const variants = {
		default: 'bg-gray-100 text-gray-800',
		success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50',
		warning: 'bg-amber-50 text-amber-700 border border-amber-200/50',
		danger: 'bg-red-50 text-red-700 border border-red-200/50',
		info: 'bg-blue-50 text-blue-700 border border-blue-200/50',
		secondary: 'bg-[#FBF5E6] text-[#856404] border border-[#C59B27]/30',
	}

	return (
		<span
			className={cn(
				'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
				variants[variant],
				className,
			)}
			{...props}
		>
			{children}
		</span>
	)
}

import React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	hasError?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type = 'text', hasError = false, ...props }, ref) => {
		return (
			<input
				type={type}
				ref={ref}
				className={cn(
					'block w-full min-h-[44px] rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-[#0B132B] placeholder:text-gray-400 transition-all focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60',
					hasError &&
						'border-red-500 ring-2 ring-red-500/20 focus:border-red-500 focus:ring-red-500/20 animate-shake',
					className,
				)}
				{...props}
			/>
		)
	},
)

Input.displayName = 'Input'

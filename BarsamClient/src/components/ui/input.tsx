import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	hasError?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, hasError, type, ...props }, ref) => {
		return (
			<input
				type={type}
				ref={ref}
				className={cn(
					'w-full min-h-[44px] px-4 rounded-xl bg-white/85 text-primary text-sm transition-all outline-none border shadow-2xs placeholder:text-slate-400',
					hasError
						? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger animate-shake'
						: 'border-slate-200/90 focus:border-secondary focus:ring-1 focus:ring-secondary focus:bg-white',
					className,
				)}
				{...props}
			/>
		)
	},
)
Input.displayName = 'Input'

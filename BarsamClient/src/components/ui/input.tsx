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
					'w-full min-h-[44px] px-4 rounded-xl bg-canvas text-primary text-sm transition-all outline-none border',
					hasError
						? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger animate-shake'
						: 'border-outline-variant/60 focus:border-primary focus:bg-surface',
					className,
				)}
				{...props}
			/>
		)
	},
)
Input.displayName = 'Input'

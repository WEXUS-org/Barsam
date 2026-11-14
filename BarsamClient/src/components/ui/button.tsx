import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
	size?: 'sm' | 'md' | 'lg'
	isLoading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props },
		ref,
	) => {
		const baseStyles =
			'inline-flex items-center justify-center font-medium transition-all duration-200 select-none rounded-full min-h-[44px] min-w-[44px] focus:outline-none disabled:opacity-50 disabled:pointer-events-none'

		const variants = {
			primary: 'bg-primary text-on-primary hover:bg-primary/90 shadow-sm active:scale-[0.98]',
			secondary:
				'bg-secondary text-on-primary hover:bg-secondary/90 shadow-sm active:scale-[0.98]',
			outline:
				'bg-surface text-primary border border-outline-variant hover:bg-surface-container-low shadow-sm',
			ghost: 'bg-transparent text-primary hover:bg-surface-container-low',
		}

		const sizes = {
			sm: 'px-4 py-2 text-xs',
			md: 'px-6 py-2.5 text-sm',
			lg: 'px-8 py-3.5 text-base',
		}

		return (
			<button
				ref={ref}
				disabled={disabled || isLoading}
				className={cn(baseStyles, variants[variant], sizes[size], className)}
				{...props}
			>
				{isLoading ? (
					<span className="flex items-center gap-2">
						<svg
							className="animate-spin h-4 w-4 text-current"
							fill="none"
							viewBox="0 0 24 24"
						>
							<circle
								className="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								strokeWidth="4"
							/>
							<path
								className="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8v8H4z"
							/>
						</svg>
						<span>در حال پردازش...</span>
					</span>
				) : (
					children
				)}
			</button>
		)
	},
)
Button.displayName = 'Button'

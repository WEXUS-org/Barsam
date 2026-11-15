import React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'danger' | 'gold' | 'ghost' | 'outline'
	size?: 'sm' | 'md' | 'lg'
	isLoading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant = 'primary',
			size = 'md',
			isLoading = false,
			disabled,
			children,
			...props
		},
		ref,
	) => {
		const baseStyles =
			'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none min-h-[44px]'

		const variants = {
			primary:
				'bg-[#0B132B] text-white hover:bg-[#0B132B]/90 focus:ring-[#0B132B]',
			secondary:
				'bg-white border border-gray-200 text-[#0B132B] hover:bg-gray-50 focus:ring-gray-200',
			danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
			gold: 'bg-[#C59B27] text-white hover:bg-[#B38C22] focus:ring-[#C59B27]',
			ghost: 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-200',
			outline:
				'border border-[#0B132B] text-[#0B132B] hover:bg-[#0B132B] hover:text-white focus:ring-[#0B132B]',
		}

		const sizes = {
			sm: 'text-xs px-3 py-1.5 rounded-lg min-w-[44px]',
			md: 'text-sm px-4 py-2 rounded-xl min-w-[44px]',
			lg: 'text-base px-6 py-3 rounded-xl min-w-[44px]',
		}

		return (
			<button
				ref={ref}
				disabled={disabled || isLoading}
				className={cn(
					baseStyles,
					variants[variant],
					sizes[size],
					className,
				)}
				{...props}
			>
				{isLoading ? (
					<span className="flex items-center gap-2">
						<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
						<span>{children}</span>
					</span>
				) : (
					children
				)}
			</button>
		)
	},
)

Button.displayName = 'Button'

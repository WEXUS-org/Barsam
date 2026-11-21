'use client'

import React, { useEffect, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ModalProps {
	isOpen: boolean
	onClose: () => void
	title: string
	description?: string
	children: React.ReactNode
	maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
}

export function Modal({
	isOpen,
	onClose,
	title,
	description,
	children,
	maxWidth = 'md',
}: ModalProps) {
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	const handleKeyDown = useCallback(
		(event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose()
			}
		},
		[onClose],
	)

	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden'
			window.addEventListener('keydown', handleKeyDown)
		} else {
			document.body.style.overflow = ''
		}

		return () => {
			document.body.style.overflow = ''
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen, handleKeyDown])

	const maxWidthClasses = {
		sm: 'sm:max-w-sm',
		md: 'sm:max-w-md',
		lg: 'sm:max-w-lg',
		xl: 'sm:max-w-xl',
		'2xl': 'sm:max-w-2xl',
	}

	if (!mounted) return null

	return createPortal(
		<AnimatePresence>
			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
					{/* Backdrop */}
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.15 }}
						className="fixed inset-0 bg-black/50 backdrop-blur-sm"
						onClick={onClose}
						aria-hidden="true"
					/>

					{/* Modal Dialog Content */}
					<motion.div
						initial={{ opacity: 0, y: 16, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 16, scale: 0.98 }}
						transition={{ duration: 0.2, ease: 'easeOut' }}
						className={cn(
							'relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl flex flex-col',
							maxWidthClasses[maxWidth],
						)}
						onClick={(e) => e.stopPropagation()}
						role="dialog"
						aria-modal="true"
					>
						{/* Sticky Header */}
						<div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
							<div>
								<h3 className="text-base font-bold text-[#0B132B]">
									{title}
								</h3>
								{description && (
									<p className="mt-0.5 text-xs text-gray-500">
										{description}
									</p>
								)}
							</div>
							<button
								type="button"
								onClick={onClose}
								className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
								aria-label="بستن"
							>
								<X className="h-5 w-5" />
							</button>
						</div>

						{/* Modal Body */}
						<div className="px-6 py-5 flex-1">{children}</div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>,
		document.body,
	)
}

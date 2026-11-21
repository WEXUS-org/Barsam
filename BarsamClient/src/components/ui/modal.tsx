'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
	isOpen: boolean
	onClose: () => void
	title: string
	children: React.ReactNode
	className?: string
	zIndex?: string
}

export function Modal({
	isOpen,
	onClose,
	title,
	children,
	className,
	zIndex = 'z-50',
}: ModalProps) {
	// Dismissal Guarantee 1: Escape Key
	React.useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		if (isOpen) {
			document.body.style.overflow = 'hidden'
			window.addEventListener('keydown', handleKeyDown)
		}
		return () => {
			document.body.style.overflow = 'unset'
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen, onClose])

	return (
		<AnimatePresence>
			{isOpen && (
				<div
					className={cn(
						'fixed inset-0 flex items-center justify-center p-4 sm:p-6 overflow-y-auto',
						zIndex,
					)}
				>
					{/* Dismissal Guarantee 2: Outside Backdrop Click */}
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
						className="fixed inset-0 bg-primary/40 backdrop-blur-sm transition-opacity"
					/>

					{/* Modal Dialog Content Container (Zero-Flush Guarantee) */}
					<motion.div
						initial={{ opacity: 0, scale: 0.95, y: 10 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.95, y: 10 }}
						transition={{ duration: 0.2 }}
						onClick={(e) => e.stopPropagation()}
						className={cn(
							'relative w-full max-w-lg bg-surface rounded-2xl shadow-xl overflow-hidden z-10 border border-outline-variant/60 flex flex-col max-h-[90vh]',
							className,
						)}
					>
						{/* Sticky Header with Title and Dismissal Guarantee 3: X Button */}
						<div className="sticky top-0 bg-surface/95 backdrop-blur-md px-6 py-4 border-b border-outline-variant/40 flex items-center justify-between z-20">
							<h3 className="font-bold text-lg text-primary">{title}</h3>
							<button
								onClick={onClose}
								className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-text-muted hover:text-primary hover:bg-surface-container transition-colors"
								aria-label="بستن"
							>
								<X className="w-5 h-5" />
							</button>
						</div>

						{/* Scrollable Body with Minimum py-5 px-6 Padding */}
						<div className="p-6 overflow-y-auto space-y-4">{children}</div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>
	)
}

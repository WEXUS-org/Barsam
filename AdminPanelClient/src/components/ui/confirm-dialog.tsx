'use client'

import React from 'react'
import { Modal } from './modal'
import { Button } from './button'
import { AlertTriangle } from 'lucide-react'

export interface ConfirmDialogProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	title: string
	message: string
	confirmText?: string
	cancelText?: string
	variant?: 'danger' | 'primary'
	isLoading?: boolean
}

export function ConfirmDialog({
	isOpen,
	onClose,
	onConfirm,
	title,
	message,
	confirmText = 'تایید',
	cancelText = 'انصراف',
	variant = 'danger',
	isLoading = false,
}: ConfirmDialogProps) {
	return (
		<Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
			<div className="space-y-4">
				<div className="flex items-start gap-3">
					<div
						className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
							variant === 'danger'
								? 'bg-red-50 text-red-600'
								: 'bg-amber-50 text-amber-600'
						}`}
					>
						<AlertTriangle className="h-5 w-5" />
					</div>
					<p className="text-sm leading-relaxed text-gray-600">
						{message}
					</p>
				</div>

				<div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
					<Button
						type="button"
						variant="secondary"
						size="sm"
						onClick={onClose}
						disabled={isLoading}
					>
						{cancelText}
					</Button>
					<Button
						type="button"
						variant={variant}
						size="sm"
						onClick={onConfirm}
						isLoading={isLoading}
					>
						{confirmText}
					</Button>
				</div>
			</div>
		</Modal>
	)
}

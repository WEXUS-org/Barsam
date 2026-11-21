'use client'

import * as React from 'react'
import { Modal } from '@/components/ui/modal'
import { ApplicationForm } from './ApplicationForm'

interface ApplicationModalProps {
	isOpen: boolean
	onClose: () => void
	initialPlanId?: string
}

export function ApplicationModal({
	isOpen,
	onClose,
	initialPlanId,
}: ApplicationModalProps) {
	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="ثبت درخواست اولیه تسهیلات"
			className="max-w-2xl"
		>
			{isOpen && (
				<div className="space-y-4">
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						اطلاعات اولیه خود را وارد نمایید؛ پس از تایید پیامکی، پرونده اعتباری شما تشکیل شده و توسط کارشناسان برسام بازرگان پیگیری خواهد شد.
					</p>
					<ApplicationForm
						preSelectedPlanId={initialPlanId}
						isInsideModal
					/>
				</div>
			)}
		</Modal>
	)
}

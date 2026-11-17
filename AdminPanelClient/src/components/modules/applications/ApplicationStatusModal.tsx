'use client'

import React, { useActionState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { updateApplicationStatusAction } from '@/actions/application.actions'
import { toast } from 'sonner'
import { IApplication, ApplicationStatus } from '@/types/domain'

interface ApplicationStatusModalProps {
	application: IApplication | null
	isOpen: boolean
	onClose: () => void
}

const statusOptions: { value: ApplicationStatus; label: string }[] = [
	{ value: 'SUBMITTED', label: 'ثبت شده' },
	{ value: 'IN_REVIEW', label: 'در حال بررسی کارشناسی' },
	{ value: 'APPROVED', label: 'تایید نهایی' },
	{ value: 'REJECTED', label: 'رد درخواست' },
	{ value: 'CANCELLED', label: 'لغو پرونده' },
]

export function ApplicationStatusModal({
	application,
	isOpen,
	onClose,
}: ApplicationStatusModalProps) {
	const [state, formAction, isPending] = useActionState(
		updateApplicationStatusAction,
		null,
	)

	const [status, setStatus] = React.useState<ApplicationStatus>(
		application?.status || 'SUBMITTED',
	)
	const [adminNotes, setAdminNotes] = React.useState(
		application?.adminNotes || '',
	)

	useEffect(() => {
		if (application) {
			setStatus(application.status)
			setAdminNotes(application.adminNotes || '')
		}
	}, [application])

	useEffect(() => {
		if (state?.message) {
			if (state.success) {
				toast.success(state.message)
				onClose()
			} else {
				toast.error(state.message)
			}
		}
	}, [state, onClose])

	if (!application) return null

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="تعیین وضعیت پرونده"
			description={`متقاضی: ${application.applicantName} (کد پیگیری: ${application.trackingNumber})`}
			maxWidth="md"
		>
			<form noValidate action={formAction} className="space-y-4">
				<input
					type="hidden"
					name="applicationId"
					value={application._id}
				/>

				<div>
					<label className="mb-1.5 block text-xs font-semibold text-gray-700">
						وضعیت جدید پرونده
					</label>
					<Select
						name="status"
						value={status}
						onChange={(e) =>
							setStatus(e.target.value as ApplicationStatus)
						}
						hasError={!!state?.errors?.status}
						required
					>
						{statusOptions.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</Select>
				</div>

				<div>
					<label className="mb-1.5 block text-xs font-semibold text-gray-700">
						یادداشت‌های داخلی کارشناس (محرمانه)
					</label>
					<textarea
						name="adminNotes"
						rows={4}
						value={adminNotes}
						onChange={(e) => setAdminNotes(e.target.value)}
						placeholder="توضیحات و دلایل تایید یا رد پرونده جهت ثبت در سوابق..."
						className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
					/>
				</div>

				<div className="flex items-center justify-end gap-2 sticky bottom-0 z-10 bg-white/95 backdrop-blur-sm -mx-6 px-6 pb-2 pt-3 border-t border-gray-100">
					<Button
						type="button"
						variant="secondary"
						size="sm"
						onClick={onClose}
						disabled={isPending}
					>
						انصراف
					</Button>
					<Button
						type="submit"
						variant="primary"
						size="sm"
						isLoading={isPending}
					>
						ثبت و اعمال تغییرات
					</Button>
				</div>
			</form>
		</Modal>
	)
}

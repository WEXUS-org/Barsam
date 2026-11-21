'use client'

import React, { useActionState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { updateContactStatusAction } from '@/actions/contact.actions'
import { toast } from 'sonner'
import { IContact, ContactStatus } from '@/types/domain'
import { formatJalaliDateTime } from '@/lib/utils'

interface ContactMessageModalProps {
	contact: IContact | null
	isOpen: boolean
	onClose: () => void
}

const statusOptions: { value: ContactStatus; label: string }[] = [
	{ value: 'PENDING', label: 'در انتظار بررسی' },
	{ value: 'IN_PROGRESS', label: 'در حال پیگیری' },
	{ value: 'RESOLVED', label: 'پاسخ داده شده / حل شده' },
	{ value: 'CLOSED', label: 'بسته شده' },
]

const subjectLabels: Record<string, string> = {
	'leasing-plans': 'طرح‌های تسهیلاتی',
	tracking: 'پیگیری پرونده',
	partnership: 'همکاری تجاری',
	collaboration: 'همکاری تجاری',
	complaints: 'شکایات و انتقادات',
	other: 'سایر موضوعات',
}

export function ContactMessageModal({
	contact,
	isOpen,
	onClose,
}: ContactMessageModalProps) {
	const [state, formAction, isPending] = useActionState(
		updateContactStatusAction,
		null,
	)

	const [status, setStatus] = React.useState<ContactStatus>(
		contact?.status || 'PENDING',
	)
	const [adminNotes, setAdminNotes] = React.useState(
		contact?.adminNotes || '',
	)

	useEffect(() => {
		if (contact) {
			setStatus(contact.status)
			setAdminNotes(contact.adminNotes || '')
		}
	}, [contact])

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

	if (!contact) return null

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="بررسی پیام تماس"
			description={`ارسال‌کننده: ${contact.fullName} (${contact.phone})`}
			maxWidth="md"
		>
			<form noValidate action={formAction} className="space-y-4">
				<input type="hidden" name="id" value={contact._id} />

				{/* Message Details */}
				<div className="space-y-2 text-xs">
					<div className="rounded-2xl bg-gray-50 p-4 leading-relaxed text-gray-800">
						<p className="font-semibold text-gray-900 mb-1">
							متن پیام ارسالی:
						</p>
						<p className="whitespace-pre-wrap">{contact.message}</p>
					</div>

					<div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
						<span>
							موضوع:{' '}
							{subjectLabels[contact.subject] || contact.subject}
						</span>
						<span>
							تاریخ: {formatJalaliDateTime(contact.createdAt)}
						</span>
					</div>
				</div>

				<div className="border-t border-gray-100 pt-3 space-y-3">
					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							وضعیت رسیدگی
						</label>
						<Select
							name="status"
							value={status}
							onChange={(e) =>
								setStatus(e.target.value as ContactStatus)
							}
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
							یادداشت پیگیری کارشناس
						</label>
						<textarea
							name="adminNotes"
							rows={3}
							value={adminNotes}
							onChange={(e) => setAdminNotes(e.target.value)}
							placeholder="ثبت نتیجه تماس تلفنی یا پاسخ داده شده..."
							className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
						/>
					</div>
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
						ذخیره وضعیت
					</Button>
				</div>
			</form>
		</Modal>
	)
}

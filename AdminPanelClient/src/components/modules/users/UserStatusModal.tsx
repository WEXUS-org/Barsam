'use client'

import React, { useActionState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { updateUserStatusAction } from '@/actions/user.actions'
import { toast } from 'sonner'
import { IUser, UserStatus } from '@/types/domain'

interface UserStatusModalProps {
	user: IUser | null
	isOpen: boolean
	onClose: () => void
}

const statusOptions: { value: UserStatus; label: string }[] = [
	{ value: 'ACTIVE', label: 'فعال' },
	{ value: 'BANNED', label: 'مسدود شده (Ban)' },
	{ value: 'DEACTIVATED', label: 'غیرفعال موقت' },
]

export function UserStatusModal({
	user,
	isOpen,
	onClose,
}: UserStatusModalProps) {
	const [state, formAction, isPending] = useActionState(
		updateUserStatusAction,
		null,
	)

	const [status, setStatus] = React.useState<UserStatus>(
		user?.status || 'ACTIVE',
	)

	useEffect(() => {
		if (user) {
			setStatus(user.status)
		}
	}, [user])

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

	if (!user) return null

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="تغییر وضعیت کاربر"
			description={`کاربر: ${user.name || user.phone}`}
			maxWidth="sm"
		>
			<form noValidate action={formAction} className="space-y-4">
				<input type="hidden" name="userId" value={user._id} />

				<div>
					<label className="mb-1.5 block text-xs font-semibold text-gray-700">
						وضعیت جدید
					</label>
					<Select
						name="status"
						value={status}
						onChange={(e) =>
							setStatus(e.target.value as UserStatus)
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

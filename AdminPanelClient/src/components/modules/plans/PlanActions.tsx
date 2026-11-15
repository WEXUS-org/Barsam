'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { IPlan } from '@/types/domain'
import {
	deletePlanAction,
	togglePlanStatusAction,
} from '@/actions/plan.actions'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from 'sonner'
import { Edit2, Trash2, Power } from 'lucide-react'

interface PlanActionsProps {
	plan: IPlan
}

export function PlanActions({ plan }: PlanActionsProps) {
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const [isDeleting, setIsDeleting] = useState(false)
	const [isToggling, setIsToggling] = useState(false)

	const handleDelete = async () => {
		try {
			setIsDeleting(true)
			const res = await deletePlanAction(plan._id)
			if (res.success) {
				toast.warning('طرح تسهیلاتی با موفقیت حذف گردید.')
				setDeleteDialogOpen(false)
			} else {
				toast.error(res.message || 'خطا در حذف طرح.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsDeleting(false)
		}
	}

	const handleToggleStatus = async () => {
		try {
			setIsToggling(true)
			const res = await togglePlanStatusAction(plan._id, plan.isActive)
			if (res.success) {
				toast.success(
					plan.isActive
						? 'طرح با موفقیت غیرفعال شد.'
						: 'طرح با موفقیت فعال شد.',
				)
			} else {
				toast.error(res.message || 'خطا در تغییر وضعیت طرح.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsToggling(false)
		}
	}

	return (
		<>
			<div className="flex items-center justify-end gap-1">
				<button
					type="button"
					onClick={handleToggleStatus}
					disabled={isToggling}
					className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 transition ${
						plan.isActive
							? 'text-emerald-600 hover:bg-emerald-50'
							: 'text-gray-400 hover:bg-gray-100'
					}`}
					title={plan.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
					aria-label="تغییر وضعیت فعال بودن طرح"
				>
					<Power className="h-4 w-4" />
				</button>

				<Link
					href={`/plans/${plan._id}/edit`}
					className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B] transition"
					title="ویرایش طرح"
					aria-label="ویرایش طرح تسهیلاتی"
				>
					<Edit2 className="h-4 w-4" />
				</Link>

				<button
					type="button"
					onClick={() => setDeleteDialogOpen(true)}
					className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 hover:text-red-700 transition"
					title="حذف طرح"
					aria-label="حذف طرح تسهیلاتی"
				>
					<Trash2 className="h-4 w-4" />
				</button>
			</div>

			<ConfirmDialog
				isOpen={deleteDialogOpen}
				onClose={() => setDeleteDialogOpen(false)}
				onConfirm={handleDelete}
				title="حذف طرح تسهیلاتی"
				message={`آیا از حذف دائم طرح «${plan.title}» اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`}
				confirmText="بله، حذف شود"
				cancelText="انصراف"
				variant="danger"
				isLoading={isDeleting}
			/>
		</>
	)
}

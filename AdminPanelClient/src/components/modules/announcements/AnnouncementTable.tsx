'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { IAnnouncement } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { deleteAnnouncementAction } from '@/actions/announcement.actions'
import { formatJalaliDate } from '@/lib/utils'
import { toast } from 'sonner'
import { Pin, Trash2, Edit2 } from 'lucide-react'

interface AnnouncementTableProps {
	announcements: IAnnouncement[]
}

export function AnnouncementTable({ announcements }: AnnouncementTableProps) {
	const [selectedItem, setSelectedItem] = useState<IAnnouncement | null>(null)
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const [isDeleting, setIsDeleting] = useState(false)

	const handleDelete = async () => {
		if (!selectedItem) return
		try {
			setIsDeleting(true)
			const res = await deleteAnnouncementAction(selectedItem._id)
			if (res.success) {
				toast.warning('اطلاعیه با موفقیت حذف گردید.')
				setDeleteDialogOpen(false)
			} else {
				toast.error(res.message || 'خطا در حذف اطلاعیه.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsDeleting(false)
		}
	}

	if (announcements.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ اطلاعیه‌ای در این بخش یافت نشد.
			</div>
		)
	}

	return (
		<>
			{/* Desktop Table View (>= md) */}
			<div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-100 bg-white shadow-sm">
				<table className="min-w-full divide-y divide-gray-100 text-sm">
					<thead className="bg-[#F8FAFC]">
						<tr>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								عنوان اطلاعیه
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								شماره بخشنامه
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								سنجاق شده
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ انتشار
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								وضعیت
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								عملیات
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{announcements.map((item) => (
							<tr
								key={item._id}
								className="hover:bg-gray-50/70 transition"
							>
								<td className="px-5 py-4 font-bold text-gray-900 text-xs">
									<div>
										<span className="flex items-center gap-1.5">
											{item.isPinned && (
												<Pin className="h-3.5 w-3.5 text-[#C59B27] fill-[#C59B27]" />
											)}
											{item.title}
										</span>
										<p className="font-mono text-[11px] text-gray-400 mt-0.5">
											{item.slug}
										</p>
									</div>
								</td>
								<td className="px-5 py-4 font-mono text-xs text-gray-600">
									{item.announcementNumber || '-'}
								</td>
								<td className="px-5 py-4 text-xs">
									{item.isPinned ? (
										<span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
											سنجاق شده
										</span>
									) : (
										<span className="text-gray-400">
											عادی
										</span>
									)}
								</td>
								<td className="px-5 py-4 text-xs text-gray-400">
									{formatJalaliDate(item.createdAt)}
								</td>
								<td className="px-5 py-4">
									<Badge
										variant={
											item.isPublished
												? 'success'
												: 'default'
										}
									>
										{item.isPublished
											? 'منتشر شده'
											: 'پیش‌نویس'}
									</Badge>
								</td>
								<td className="px-5 py-4 text-end">
									<div className="flex items-center justify-end gap-1">
										<Link
											href={`/announcements/${item._id}/edit`}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B] transition"
											title="ویرایش اطلاعیه"
											aria-label="ویرایش اطلاعیه"
										>
											<Edit2 className="h-4 w-4" />
										</Link>
										<button
											type="button"
											onClick={() => {
												setSelectedItem(item)
												setDeleteDialogOpen(true)
											}}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 hover:text-red-700 transition"
											title="حذف اطلاعیه"
											aria-label="حذف اطلاعیه"
										>
											<Trash2 className="h-4 w-4" />
										</button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{announcements.map((item) => (
					<div
						key={item._id}
						className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
					>
						<div className="flex items-center justify-between border-b border-gray-100 pb-3">
							<div className="flex items-center gap-1.5">
								{item.isPinned && (
									<Pin className="h-4 w-4 text-[#C59B27] fill-[#C59B27]" />
								)}
								<div>
									<h4 className="font-bold text-sm text-[#0B132B]">
										{item.title}
									</h4>
									<p className="font-mono text-xs text-gray-400 mt-0.5">
										{item.slug}
									</p>
								</div>
							</div>
							<Badge
								variant={
									item.isPublished ? 'success' : 'default'
								}
							>
								{item.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
							</Badge>
						</div>

						<div className="grid grid-cols-2 gap-2 py-3 text-xs">
							<div>
								<span className="text-gray-400">
									شماره بخشنامه:
								</span>
								<p className="font-mono font-medium text-gray-700 mt-0.5">
									{item.announcementNumber || '-'}
								</p>
							</div>
							<div>
								<span className="text-gray-400">
									تاریخ ثبت:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{formatJalaliDate(item.createdAt)}
								</p>
							</div>
							<div className="col-span-2">
								<span className="text-gray-400">خلاصه:</span>
								<p className="font-medium text-gray-700 mt-0.5 line-clamp-2">
									{item.summary}
								</p>
							</div>
						</div>

						<div className="border-t border-gray-100 pt-3 flex items-center justify-end gap-2">
							<Link
								href={`/announcements/${item._id}/edit`}
								className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
							>
								<Edit2 className="h-4 w-4" />
								<span>ویرایش</span>
							</Link>
							<button
								type="button"
								onClick={() => {
									setSelectedItem(item)
									setDeleteDialogOpen(true)
								}}
								className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 transition"
								aria-label="حذف اطلاعیه"
							>
								<Trash2 className="h-4 w-4" />
							</button>
						</div>
					</div>
				))}
			</div>

			<ConfirmDialog
				isOpen={deleteDialogOpen}
				onClose={() => setDeleteDialogOpen(false)}
				onConfirm={handleDelete}
				title="حذف اطلاعیه"
				message={`آیا از حذف دائم اطلاعیه «${selectedItem?.title}» اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`}
				confirmText="بله، حذف شود"
				cancelText="انصراف"
				variant="danger"
				isLoading={isDeleting}
			/>
		</>
	)
}

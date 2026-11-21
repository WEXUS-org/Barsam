'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { IBanner } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { deleteBannerAction } from '@/actions/banner.actions'
import { toast } from 'sonner'
import { Trash2, Edit2, ExternalLink, ImageIcon } from 'lucide-react'

interface BannerTableProps {
	banners: IBanner[]
}

export function BannerTable({ banners }: BannerTableProps) {
	const [selectedItem, setSelectedItem] = useState<IBanner | null>(null)
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const [isDeleting, setIsDeleting] = useState(false)

	const handleDelete = async () => {
		if (!selectedItem) return
		try {
			setIsDeleting(true)
			const res = await deleteBannerAction(selectedItem._id)
			if (res.success) {
				toast.warning('اسلایدر بنر با موفقیت حذف گردید.')
				setDeleteDialogOpen(false)
			} else {
				toast.error(res.message || 'خطا در حذف بنر.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsDeleting(false)
		}
	}

	if (banners.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				<ImageIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
				<p className="font-semibold text-gray-700">هیچ بنری برای صفحه اصلی ثبت نشده است.</p>
				<p className="text-xs text-gray-400 mt-1">با کلیک روی «افزودن بنر جدید» اولین اسلاید را ایجاد نمایید.</p>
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
								پیش‌نمایش تصویر
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								متن اصلی (اختیاری)
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								متن مکمل (اختیاری)
							</th>
							<th className="px-5 py-4 text-center font-semibold text-gray-500 text-xs">
								اولویت ترتیب
							</th>
							<th className="px-5 py-4 text-center font-semibold text-gray-500 text-xs">
								وضعیت
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								عملیات
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{banners.map((item) => (
							<tr
								key={item._id}
								className="hover:bg-gray-50/70 transition"
							>
								<td className="px-5 py-4 text-xs">
									<div className="relative w-28 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shadow-xs">
										<Image
											src={item.imageUrl}
											alt={item.title || 'Banner'}
											fill
											className="object-cover"
											unoptimized
										/>
									</div>
								</td>
								<td className="px-5 py-4 font-bold text-gray-900 text-xs max-w-xs">
									{item.title ? (
										<span className="line-clamp-2">{item.title}</span>
									) : (
										<span className="text-gray-400 font-normal">بدون متن اصلی</span>
									)}
								</td>
								<td className="px-5 py-4 text-xs text-gray-600 max-w-xs">
									{item.subtitle ? (
										<span className="line-clamp-2">{item.subtitle}</span>
									) : (
										<span className="text-gray-400">بدون متن مکمل</span>
									)}
								</td>
								<td className="px-5 py-4 text-center font-mono text-xs text-gray-700">
									{item.order}
								</td>
								<td className="px-5 py-4 text-center text-xs">
									<Badge
										variant={
											item.isActive ? 'success' : 'default'
										}
									>
										{item.isActive ? 'فعال' : 'غیرفعال'}
									</Badge>
								</td>
								<td className="px-5 py-4 text-end">
									<div className="flex items-center justify-end gap-2">
										{item.linkUrl && (
											<a
												href={item.linkUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition"
												title="مشاهده لینک مقصد"
											>
												<ExternalLink className="h-4 w-4" />
											</a>
										)}
										<Link
											href={`/banners/${item._id}/edit`}
											className="p-1.5 text-gray-500 hover:text-[#0B132B] rounded-lg hover:bg-gray-100 transition"
											title="ویرایش بنر"
										>
											<Edit2 className="h-4 w-4" />
										</Link>
										<button
											type="button"
											onClick={() => {
												setSelectedItem(item)
												setDeleteDialogOpen(true)
											}}
											className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 transition"
											title="حذف بنر"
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

			{/* Mobile Cards View (< md) */}
			<div className="grid grid-cols-1 gap-4 md:hidden">
				{banners.map((item) => (
					<div
						key={item._id}
						className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-3"
					>
						<div className="relative w-full h-36 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
							<Image
								src={item.imageUrl}
								alt={item.title || 'Banner'}
								fill
								className="object-cover"
								unoptimized
							/>
							<div className="absolute top-2 right-2">
								<Badge
									variant={
										item.isActive ? 'success' : 'default'
									}
								>
									{item.isActive ? 'فعال' : 'غیرفعال'}
								</Badge>
							</div>
							<div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono px-2 py-0.5 rounded-md">
								اولویت: {item.order}
							</div>
						</div>

						<div className="space-y-1">
							<h4 className="text-xs font-bold text-gray-900">
								{item.title || 'بدون متن اصلی'}
							</h4>
							{item.subtitle && (
								<p className="text-[11px] text-gray-500 line-clamp-2">
									{item.subtitle}
								</p>
							)}
						</div>

						<div className="border-t border-gray-100 pt-3 flex items-center justify-end gap-2">
							<Link
								href={`/banners/${item._id}/edit`}
								className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
							>
								<Edit2 className="h-3.5 w-3.5" />
								<span>ویرایش</span>
							</Link>
							<button
								type="button"
								onClick={() => {
									setSelectedItem(item)
									setDeleteDialogOpen(true)
								}}
								className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-100 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
							>
								<Trash2 className="h-3.5 w-3.5" />
								<span>حذف</span>
							</button>
						</div>
					</div>
				))}
			</div>

			<ConfirmDialog
				isOpen={deleteDialogOpen}
				title="حذف بنر اسلایدر"
				message="آیا از حذف این بنر اسلایدر اطمینان دارید؟ این عملیات غیرقابل بازگشت است."
				confirmText="بله، حذف کن"
				cancelText="انصراف"
				variant="danger"
				isLoading={isDeleting}
				onConfirm={handleDelete}
				onClose={() => setDeleteDialogOpen(false)}
			/>
		</>
	)
}

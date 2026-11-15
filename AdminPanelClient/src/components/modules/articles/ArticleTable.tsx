'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { IArticle } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { deleteArticleAction } from '@/actions/article.actions'
import { formatJalaliDate, toPersianDigits } from '@/lib/utils'
import { toast } from 'sonner'
import { Edit2, Trash2, Eye } from 'lucide-react'

interface ArticleTableProps {
	articles: IArticle[]
}

export function ArticleTable({ articles }: ArticleTableProps) {
	const [selectedArticle, setSelectedArticle] = useState<IArticle | null>(
		null,
	)
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const [isDeleting, setIsDeleting] = useState(false)

	const handleDelete = async () => {
		if (!selectedArticle) return
		try {
			setIsDeleting(true)
			const res = await deleteArticleAction(selectedArticle._id)
			if (res.success) {
				toast.warning('مقاله با موفقیت حذف گردید.')
				setDeleteDialogOpen(false)
			} else {
				toast.error(res.message || 'خطا در حذف مقاله.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsDeleting(false)
		}
	}

	if (articles.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ مقاله‌ای در این بخش یافت نشد.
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
								عنوان مقاله
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								دسته‌بندی
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								زمان مطالعه
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								بازدیدها
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ ایجاد
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								وضعیت انتشار
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								عملیات
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{articles.map((art) => (
							<tr
								key={art._id}
								className="hover:bg-gray-50/70 transition"
							>
								<td className="px-5 py-4 font-bold text-gray-900 text-xs">
									<div>
										<span>{art.title}</span>
										<p className="font-mono text-[11px] text-gray-400 mt-0.5">
											{art.slug}
										</p>
									</div>
								</td>
								<td className="px-5 py-4 text-xs text-gray-600">
									{art.category || 'عمومی'}
								</td>
								<td className="px-5 py-4 text-xs text-gray-600">
									{toPersianDigits(art.readTimeMinutes)} دقیقه
								</td>
								<td className="px-5 py-4 text-xs text-gray-600">
									<span className="flex items-center gap-1 font-mono">
										<Eye className="h-3.5 w-3.5 text-gray-400" />
										{toPersianDigits(art.viewsCount)}
									</span>
								</td>
								<td className="px-5 py-4 text-xs text-gray-400">
									{formatJalaliDate(art.createdAt)}
								</td>
								<td className="px-5 py-4">
									<Badge
										variant={
											art.isPublished
												? 'success'
												: 'warning'
										}
									>
										{art.isPublished
											? 'منتشر شده'
											: 'پیش‌نویس'}
									</Badge>
								</td>
								<td className="px-5 py-4 text-end">
									<div className="flex items-center justify-end gap-1">
										<Link
											href={`/articles/${art._id}/edit`}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B] transition"
											title="ویرایش مقاله"
											aria-label="ویرایش مقاله"
										>
											<Edit2 className="h-4 w-4" />
										</Link>
										<button
											type="button"
											onClick={() => {
												setSelectedArticle(art)
												setDeleteDialogOpen(true)
											}}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 hover:text-red-700 transition"
											title="حذف مقاله"
											aria-label="حذف مقاله"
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
				{articles.map((art) => (
					<div
						key={art._id}
						className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
					>
						<div className="flex items-center justify-between border-b border-gray-100 pb-3">
							<div>
								<h4 className="font-bold text-sm text-[#0B132B]">
									{art.title}
								</h4>
								<p className="font-mono text-xs text-gray-400 mt-0.5">
									{art.slug}
								</p>
							</div>
							<Badge
								variant={
									art.isPublished ? 'success' : 'warning'
								}
							>
								{art.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
							</Badge>
						</div>

						<div className="grid grid-cols-2 gap-2 py-3 text-xs">
							<div>
								<span className="text-gray-400">
									دسته‌بندی:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{art.category || 'عمومی'}
								</p>
							</div>
							<div>
								<span className="text-gray-400">بازدیدها:</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{toPersianDigits(art.viewsCount)} بار
								</p>
							</div>
							<div>
								<span className="text-gray-400">
									زمان مطالعه:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{toPersianDigits(art.readTimeMinutes)} دقیقه
								</p>
							</div>
							<div>
								<span className="text-gray-400">
									تاریخ ایجاد:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{formatJalaliDate(art.createdAt)}
								</p>
							</div>
						</div>

						<div className="border-t border-gray-100 pt-3 flex items-center justify-end gap-2">
							<Link
								href={`/articles/${art._id}/edit`}
								className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
							>
								<Edit2 className="h-4 w-4" />
								<span>ویرایش</span>
							</Link>
							<button
								type="button"
								onClick={() => {
									setSelectedArticle(art)
									setDeleteDialogOpen(true)
								}}
								className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 transition"
								aria-label="حذف مقاله"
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
				title="حذف مقاله"
				message={`آیا از حذف دائم مقاله «${selectedArticle?.title}» اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`}
				confirmText="بله، حذف شود"
				cancelText="انصراف"
				variant="danger"
				isLoading={isDeleting}
			/>
		</>
	)
}

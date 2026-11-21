'use client'

import React, { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
	createAnnouncementAction,
	updateAnnouncementAction,
} from '@/actions/announcement.actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker'
import { toast } from 'sonner'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { IAnnouncement } from '@/types/domain'

interface AnnouncementFormProps {
	announcement?: IAnnouncement | null
}

export function AnnouncementForm({ announcement }: AnnouncementFormProps) {
	const router = useRouter()
	const boundAction = announcement
		? updateAnnouncementAction.bind(null, announcement._id)
		: createAnnouncementAction

	const [state, formAction, isPending] = useActionState(boundAction, null)

	const initialPublishedAt = announcement?.publishedAt
		? new Date(announcement.publishedAt).toISOString().split('T')[0]
		: ''

	const [formData, setFormData] = React.useState({
		title: announcement?.title || '',
		slug: announcement?.slug || '',
		summary: announcement?.summary || '',
		content: announcement?.content || '',
		isPinned: announcement?.isPinned ?? false,
		isPublished: announcement?.isPublished ?? true,
		publishedAt: initialPublishedAt,
	})

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
		>,
	) => {
		const { name, value, type } = e.target
		if (type === 'checkbox') {
			setFormData((prev) => ({
				...prev,
				[name]: (e.target as HTMLInputElement).checked,
			}))
		} else if (name === 'slug') {
			setFormData((prev) => ({
				...prev,
				slug: value.replace(/\s+/g, '-'),
			}))
		} else {
			setFormData((prev) => ({
				...prev,
				[name]: value,
			}))
		}
	}

	useEffect(() => {
		if (state?.message) {
			if (state.success) {
				toast.success(state.message)
				router.push('/announcements')
				router.refresh()
			} else {
				toast.error(state.message)
			}
		}
	}, [state, router])

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
			<div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-6">
				<div>
					<h3 className="text-lg font-bold text-[#0B132B]">
						{announcement
							? 'ویرایش اطلاعیه یا بخشنامه'
							: 'انتشار اطلاعیه یا بخشنامه رسمی'}
					</h3>
					<p className="text-xs text-gray-500 mt-0.5">
						{announcement
							? 'ویرایش مفاد و تنظیمات انتشار اطلاعیه'
							: 'ثبت شرایط جدید، تغییرات نرخ تسهیلات و ابلاغیه‌های عمومی'}
					</p>
				</div>
				<Link
					href="/announcements"
					className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
				>
					<ArrowRight className="h-4 w-4" />
					<span>بازگشت به اطلاعیه‌ها</span>
				</Link>
			</div>

			<form noValidate action={formAction} className="space-y-6">
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							عنوان اطلاعیه
						</label>
						<Input
							name="title"
							value={formData.title}
							onChange={handleChange}
							placeholder="مثال: تغییر سقف تسهیلات طرح لیزینگ خودروهای سواری"
							hasError={!!state?.errors?.title}
							required
						/>
					</div>

					<div className="sm:col-span-1">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							شناسه پیوند (Slug انگلیسی)
						</label>
						<Input
							name="slug"
							dir="ltr"
							value={formData.slug}
							onChange={handleChange}
							placeholder="leasing-limit-update-1403"
							hasError={!!state?.errors?.slug}
							required
						/>
					</div>

					<div className="sm:col-span-1">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							تاریخ انتشار / ابلاغ رسمی (اختیاری)
						</label>
						<JalaliDatePicker
							value={formData.publishedAt}
							onChange={(isoDate) =>
								setFormData((prev) => ({
									...prev,
									publishedAt: isoDate,
								}))
							}
							disableFuture={true}
							placeholder="انتخاب تاریخ انتشار..."
							title="انتخاب تاریخ انتشار یا ابلاغ رسمی اطلاعیه"
						/>
						<p className="mt-1 text-[11px] text-gray-400">
							در صورت خالی گذاشتن، تاریخ جاری درج می‌شود.
						</p>
						<input
							type="hidden"
							name="publishedAt"
							value={formData.publishedAt}
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							خلاصه اطلاعیه
						</label>
						<textarea
							name="summary"
							rows={2}
							value={formData.summary}
							onChange={handleChange}
							placeholder="توضیح کوتاه و سریع درباره محتوای این اطلاعیه..."
							className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							متن کامل اطلاعیه
						</label>
						<textarea
							name="content"
							rows={6}
							value={formData.content}
							onChange={handleChange}
							placeholder="مشروح کامل متن بخشنامه و شرایط اجرایی..."
							className="block w-full rounded-2xl border border-gray-200 bg-white p-4 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10 leading-relaxed"
							required
						/>
					</div>

					<div className="flex items-center gap-6 sm:col-span-2 pt-2">
						<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
							<input
								type="checkbox"
								name="isPinned"
								value="true"
								checked={formData.isPinned}
								onChange={handleChange}
								className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
							/>
							<span>سنجاق (پین) در بالای لیست اطلاعیه‌ها</span>
						</label>

						<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
							<input
								type="checkbox"
								name="isPublished"
								value="true"
								checked={formData.isPublished}
								onChange={handleChange}
								className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
							/>
							<span>انتشار فوری</span>
						</label>
					</div>
				</div>

				<div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
					<Link
						href="/announcements"
						className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
					>
						انصراف
					</Link>
					<Button
						type="submit"
						variant="primary"
						isLoading={isPending}
						className="px-6"
					>
						{announcement
							? 'ذخیره تغییرات اطلاعیه'
							: 'ثبت و انتشار اطلاعیه'}
					</Button>
				</div>
			</form>
		</div>
	)
}

'use client'

import React, { useActionState, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createBannerAction, updateBannerAction } from '@/actions/banner.actions'
import { getPresignedUploadUrlAction } from '@/actions/media.actions'
import { optimizeImage } from '@/lib/image-optimizer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { ArrowRight, Upload, Loader2, ImageIcon, Link as LinkIcon } from 'lucide-react'
import { IBanner } from '@/types/domain'

interface BannerFormProps {
	banner?: IBanner | null
	currentCount?: number
}

export function BannerForm({ banner, currentCount = 0 }: BannerFormProps) {
	const router = useRouter()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [isUploading, setIsUploading] = useState(false)

	const boundAction = banner
		? updateBannerAction.bind(null, banner._id)
		: createBannerAction

	const [state, formAction, isPending] = useActionState(boundAction, null)

	const [formData, setFormData] = useState({
		imageUrl: banner?.imageUrl || '',
		title: banner?.title || '',
		subtitle: banner?.subtitle || '',
		linkUrl: banner?.linkUrl || '',
		order: banner?.order ?? currentCount,
		isActive: banner?.isActive ?? true,
	})

	const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('لطفاً فقط فایل تصویر معتبر انتخاب فرمایید.')
			return
		}

		if (file.size > 8 * 1024 * 1024) {
			toast.error('حداکثر حجم مجاز تصویر ۸ مگابایت است.')
			return
		}

		try {
			setIsUploading(true)
			// Optimize and convert to WebP client-side prior to upload
			const optimizedFile = await optimizeImage(file)

			const res = await getPresignedUploadUrlAction(
				optimizedFile.name,
				optimizedFile.type,
				optimizedFile.size,
				'banners',
			)

			if (!res.success || !res.data) {
				toast.error(res.message || 'خطا در دریافت نشانی بارگذاری تصویر.')
				setIsUploading(false)
				return
			}

			const { uploadUrl, publicUrl } = res.data

			const uploadRes = await fetch(uploadUrl, {
				method: 'PUT',
				body: optimizedFile,
				headers: {
					'Content-Type': optimizedFile.type,
				},
			})

			if (!uploadRes.ok) {
				toast.error('بارگذاری به ذخیره‌ساز ابری با خطا مواجه شد.')
				setIsUploading(false)
				return
			}

			setFormData((prev) => ({
				...prev,
				imageUrl: publicUrl,
			}))
			toast.success('تصویر بنر با موفقیت آپلود شد.')
		} catch {
			toast.error('خطای شبکه در بارگذاری تصویر.')
		} finally {
			setIsUploading(false)
			if (fileInputRef.current) {
				fileInputRef.current.value = ''
			}
		}
	}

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
				router.push('/banners')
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
						{banner
							? 'ویرایش اسلایدر بنر'
							: 'تعریف اسلایدر بنر جدید'}
					</h3>
					<p className="text-xs text-gray-500 mt-0.5">
						{banner
							? 'تنظیم تصویر، متون و ترتیب نمایش اسلاید صفحه اصلی'
							: 'افزودن تصویر جدید به اسلایدر هدر صفحه اصلی (حداکثر ۵ اسلاید)'}
					</p>
				</div>
				<Link
					href="/banners"
					className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
				>
					<ArrowRight className="h-4 w-4" />
					<span>بازگشت به بنرها</span>
				</Link>
			</div>

			<form noValidate action={formAction} className="space-y-6">
				{/* Image Upload & Preview Section */}
				<div className="space-y-3">
					<label className="block text-xs font-semibold text-gray-700">
						تصویر بنر (الزامی)
					</label>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{/* File Upload Box */}
						<div className="flex flex-col justify-center items-center rounded-2xl border-2 border-dashed border-gray-200 p-6 text-center hover:border-gray-300 transition bg-gray-50/50">
							<input
								ref={fileInputRef}
								type="file"
								accept="image/*"
								onChange={handleFileSelect}
								className="hidden"
								id="banner-file"
							/>
							<Upload className="h-8 w-8 text-gray-400 mb-2" />
							<p className="text-xs font-medium text-gray-700 mb-1">
								بارگذاری مستقیم تصویر از دستگاه
							</p>
							<p className="text-[11px] text-gray-400 mb-4">
								فرمت‌های JPG، PNG یا WebP (حداکثر ۸ مگابایت)
							</p>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={isUploading}
								onClick={() => fileInputRef.current?.click()}
								className="gap-2"
							>
								{isUploading ? (
									<>
										<Loader2 className="h-4 w-4 animate-spin text-gray-500" />
										<span>در حال بارگذاری...</span>
									</>
								) : (
									<>
										<Upload className="h-4 w-4" />
										<span>
											{formData.imageUrl
												? 'تغییر تصویر'
												: 'انتخاب و آپلود فایل تصویر'}
										</span>
									</>
								)}
							</Button>
						</div>

						{/* Preview Box */}
						<div className="relative min-h-[160px] rounded-2xl border border-gray-200 bg-gray-100 flex items-center justify-center overflow-hidden">
							{formData.imageUrl ? (
								<>
									<Image
										src={formData.imageUrl}
										alt="Preview"
										fill
										className="object-cover"
										unoptimized
									/>
									<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white text-[11px]">
										پیش‌نمایش تصویر بارگذاری‌شده
									</div>
								</>
							) : (
								<div className="text-center text-gray-400 p-4">
									<ImageIcon className="h-8 w-8 mx-auto mb-1 opacity-50" />
									<span className="text-xs">هنوز تصویری بارگذاری نشده است</span>
								</div>
							)}
						</div>
					</div>

					<input
						type="hidden"
						name="imageUrl"
						value={formData.imageUrl}
					/>
					{state?.errors?.imageUrl && (
						<p className="text-xs text-red-500 font-medium">
							بارگذاری تصویر بنر الزامی است. لطفاً یک فایل تصویر انتخاب و آپلود نمایید.
						</p>
					)}
				</div>

				{/* Texts Section */}
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div className="sm:col-span-2">
						<div className="flex items-center justify-between mb-1.5">
							<label className="text-xs font-semibold text-gray-700">
								متن اصلی اسلاید (اختیاری)
							</label>
							<span className="text-[11px] text-gray-400">
								با فونت بزرگتر در بخش پایینی بنر نمایش می‌یابد
							</span>
						</div>
						<Input
							name="title"
							value={formData.title}
							onChange={handleChange}
							placeholder="مثال: دریافت تسهیلات مالی و لیزینگ خودرو، شفاف و بدون پیچیدگی"
						/>
					</div>

					<div className="sm:col-span-2">
						<div className="flex items-center justify-between mb-1.5">
							<label className="text-xs font-semibold text-gray-700">
								متن مکمل اسلاید (اختیاری)
							</label>
							<span className="text-[11px] text-gray-400">
								با رنگ طلایی شامپاین زیر متن اصلی قرار می‌گیرد
							</span>
						</div>
						<textarea
							name="subtitle"
							rows={2}
							value={formData.subtitle}
							onChange={handleChange}
							placeholder="مثال: معرفی شفاف طرح‌های تسهیلاتی و ثبت درخواست آنلاین با تایید پیامکی جهت بررسی مستقیم توسط کارشناسان برسام."
							className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							پیوند کلیک روی اسلاید (اختیاری)
						</label>
						<div className="relative">
							<Input
								name="linkUrl"
								dir="ltr"
								value={formData.linkUrl}
								onChange={handleChange}
								placeholder="/plans یا https://..."
							/>
							<LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
						</div>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							ترتیب نمایش (اولویت)
						</label>
						<Input
							type="number"
							min="0"
							name="order"
							value={formData.order}
							onChange={handleChange}
							placeholder="0"
						/>
					</div>
				</div>

				{/* Active Toggle */}
				<div className="flex items-center gap-3 pt-2">
					<input
						type="checkbox"
						id="isActive"
						name="isActive"
						checked={formData.isActive}
						onChange={handleChange}
						className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
					/>
					<label
						htmlFor="isActive"
						className="text-xs font-medium text-gray-700 select-none cursor-pointer"
					>
						نمایش فعال در اسلایدر صفحه اصلی سایت
					</label>
				</div>

				<div className="border-t border-gray-100 pt-5 flex items-center justify-end gap-3">
					<Link
						href="/banners"
						className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
					>
						انصراف
					</Link>
					<Button
						type="submit"
						disabled={isPending || isUploading}
						className="min-h-[44px] min-w-[120px]"
					>
						{isPending
							? 'در حال ذخیره‌سازی...'
							: banner
								? 'ذخیره تغییرات'
								: 'ایجاد و انتشار بنر'}
					</Button>
				</div>
			</form>
		</div>
	)
}

'use client'

import React, { useState, useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
	createArticleAction,
	updateArticleAction,
} from '@/actions/article.actions'
import { getPresignedUploadUrlAction } from '@/actions/media.actions'
import { optimizeImage } from '@/lib/image-optimizer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RichTextEditor } from './RichTextEditor'
import { toast } from 'sonner'
import Link from 'next/link'
import { ArrowRight, Upload, Trash2, Loader2 } from 'lucide-react'
import { IArticle } from '@/types/domain'

interface ArticleFormProps {
	article?: IArticle | null
}

export function ArticleForm({ article }: ArticleFormProps) {
	const router = useRouter()
	const [content, setContent] = useState(article?.content || '')

	const boundAction = article
		? updateArticleAction.bind(null, article._id)
		: createArticleAction

	const [state, formAction, isPending] = useActionState(boundAction, null)

	const [formData, setFormData] = useState({
		title: article?.title || '',
		slug: article?.slug || '',
		category: article?.category || 'راهنمای تسهیلات',
		excerpt: article?.excerpt || '',
		coverImage: article?.coverImage || '',
		tags: article?.tags?.join(', ') || '',
		readTimeMinutes: (article?.readTimeMinutes || 5).toString(),
		isPublished: article?.isPublished ?? true,
	})

	const coverFileInputRef = useRef<HTMLInputElement>(null)
	const [isUploadingCover, setIsUploadingCover] = useState(false)
	const [showManualCoverUrl, setShowManualCoverUrl] = useState(false)

	const handleCoverFileUpload = async (
		e: React.ChangeEvent<HTMLInputElement>,
	) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('لطفاً فقط فایل تصویر انتخاب فرمایید.')
			return
		}

		if (file.size > 10 * 1024 * 1024) {
			toast.error('حداکثر حجم فایل تصویر ۱۰ مگابایت است.')
			return
		}

		setIsUploadingCover(true)
		try {
			// Optimize and convert to WebP client-side prior to upload
			const optimizedFile = await optimizeImage(file)

			const res = await getPresignedUploadUrlAction(
				optimizedFile.name,
				optimizedFile.type,
				optimizedFile.size,
				'articles',
			)

			if (!res.success || !res.data) {
				toast.error(res.message || 'خطا در دریافت نشانی بارگذاری تصویر.')
				setIsUploadingCover(false)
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
				setIsUploadingCover(false)
				return
			}

			setFormData((prev) => ({
				...prev,
				coverImage: publicUrl,
			}))
			toast.success('تصویر شاخص مقاله با موفقیت بارگذاری شد.')
		} catch (err) {
			toast.error('خطای شبکه در بارگذاری تصویر شاخص.')
		} finally {
			setIsUploadingCover(false)
			if (coverFileInputRef.current) {
				coverFileInputRef.current.value = ''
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
				router.push('/articles')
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
						{article ? 'ویرایش مقاله' : 'نگارش مقاله جدید'}
					</h3>
					<p className="text-xs text-gray-500 mt-0.5">
						محتوای آموزشی و مقالات تخصصی وبلاگ برسام
					</p>
				</div>
				<Link
					href="/articles"
					className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
				>
					<ArrowRight className="h-4 w-4" />
					<span>بازگشت به مقالات</span>
				</Link>
			</div>

			<form noValidate action={formAction} className="space-y-6">
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							عنوان مقاله
						</label>
						<Input
							name="title"
							value={formData.title}
							onChange={handleChange}
							placeholder="عنوان جذاب و کامل مقاله..."
							hasError={!!state?.errors?.title}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							شناسه پیوند (Slug انگلیسی)
						</label>
						<Input
							name="slug"
							dir="ltr"
							value={formData.slug}
							onChange={handleChange}
							placeholder="guide-to-vehicle-leasing"
							hasError={!!state?.errors?.slug}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							دسته‌بندی موضوعی
						</label>
						<Input
							name="category"
							value={formData.category}
							onChange={handleChange}
							placeholder="مثال: آموزش، تسهیلات، سرمایه‌گذاری"
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							چکیده و خلاصه مقاله
						</label>
						<textarea
							name="excerpt"
							rows={2}
							value={formData.excerpt}
							onChange={handleChange}
							placeholder="خلاصه کوتاه جهت نمایش در پیش‌نمایش و موتورهای جستجو..."
							className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							تصویر شاخص مقاله
						</label>
						<input
							type="hidden"
							name="coverImage"
							value={formData.coverImage}
						/>
						<input
							type="file"
							ref={coverFileInputRef}
							onChange={handleCoverFileUpload}
							accept="image/png,image/jpeg,image/webp,image/svg+xml"
							className="hidden"
						/>

						{formData.coverImage ? (
							<div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-50/70 p-4 transition">
								<div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
									<div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
										<img
											src={formData.coverImage}
											alt="پیش‌نمایش تصویر شاخص مقاله"
											className="h-full w-full object-cover"
										/>
									</div>
									<div className="flex-1 min-w-0 space-y-1.5">
										<div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
											<span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
											<span>تصویر شاخص با موفقیت بارگذاری گردید</span>
										</div>
										<p
											className="text-[11px] text-gray-500 truncate font-mono"
											dir="ltr"
										>
											{formData.coverImage}
										</p>
										<div className="flex flex-wrap items-center gap-2 pt-1.5">
											<button
												type="button"
												onClick={(e) => {
													e.preventDefault()
													e.stopPropagation()
													coverFileInputRef.current?.click()
												}}
												disabled={isUploadingCover}
												className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-xs hover:bg-gray-50 transition"
											>
												{isUploadingCover ? (
													<Loader2 className="h-3.5 w-3.5 animate-spin" />
												) : (
													<Upload className="h-3.5 w-3.5 text-gray-500" />
												)}
												<span>تغییر تصویر شاخص</span>
											</button>
											<button
												type="button"
												onClick={(e) => {
													e.preventDefault()
													e.stopPropagation()
													setFormData((prev) => ({
														...prev,
														coverImage: '',
													}))
												}}
												className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 shadow-xs hover:bg-red-100 transition"
											>
												<Trash2 className="h-3.5 w-3.5" />
												<span>حذف تصویر</span>
											</button>
										</div>
									</div>
								</div>
							</div>
						) : (
							<div
								onClick={(e) => {
									e.preventDefault()
									e.stopPropagation()
									if (!isUploadingCover) {
										coverFileInputRef.current?.click()
									}
								}}
								className="group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 p-6 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition"
							>
								{isUploadingCover ? (
									<div className="flex flex-col items-center gap-2 py-3">
										<Loader2 className="h-8 w-8 animate-spin text-[#0B132B]" />
										<p className="text-xs font-medium text-gray-700">
											در حال بارگذاری تصویر در ذخیره‌ساز ابری...
										</p>
									</div>
								) : (
									<div className="flex flex-col items-center gap-2">
										<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-gray-200 text-gray-600 shadow-xs group-hover:scale-105 transition">
											<Upload className="h-6 w-6 text-gray-600" />
										</div>
										<div>
											<p className="text-xs font-semibold text-gray-800">
												انتخاب و بارگذاری تصویر شاخص از دستگاه
											</p>
											<p className="text-[11px] text-gray-400 mt-1">
												فرمت‌های مجاز: PNG, JPG, WebP تا سقف ۱۰ مگابایت
											</p>
										</div>
									</div>
								)}
							</div>
						)}

						<div className="mt-2 flex items-center justify-between">
							<button
								type="button"
								onClick={(e) => {
									e.preventDefault()
									e.stopPropagation()
									setShowManualCoverUrl((prev) => !prev)
								}}
								className="text-[11px] text-gray-500 hover:text-gray-800 underline transition"
							>
								{showManualCoverUrl
									? 'بستن تنظیم مستقیم URL'
									: 'یا تنظیم مستقیم آدرس اینترنتی تصویر'}
							</button>
						</div>

						{showManualCoverUrl && (
							<div className="mt-2 rounded-xl border border-gray-200 bg-white p-3">
								<Input
									name="coverImageUrlInput"
									dir="ltr"
									value={formData.coverImage}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											coverImage: e.target.value,
										}))
									}
									placeholder="https://example.com/cover.jpg"
								/>
							</div>
						)}
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							برچسب‌ها (با کاما جدا شوند)
						</label>
						<Input
							name="tags"
							value={formData.tags}
							onChange={handleChange}
							placeholder="لیزینگ, خودرو, وام بانکی"
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							تخمین زمان مطالعه (دقیقه)
						</label>
						<Input
							name="readTimeMinutes"
							type="number"
							value={formData.readTimeMinutes}
							onChange={handleChange}
							dir="ltr"
							min={1}
						/>
					</div>

					<div className="flex items-center pt-6">
						<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
							<input
								type="checkbox"
								name="isPublished"
								value="true"
								checked={formData.isPublished}
								onChange={handleChange}
								className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
							/>
							<span>انتشار عمومی بلافاصله پس از ذخیره</span>
						</label>
					</div>

					{/* Rich Text Content with WYSIWYG & Image Upload */}
					<div className="sm:col-span-2 space-y-2">
						<label className="block text-xs font-semibold text-gray-700">
							محتوای اصلی مقاله (همراه با قابلیت درج تصویر، تیتر و پیوند)
						</label>
						<RichTextEditor
							value={content}
							onChange={setContent}
							name="content"
						/>
					</div>
				</div>

				<div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
					<Link
						href="/articles"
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
						{article ? 'ذخیره تغییرات مقاله' : 'انتشار مقاله'}
					</Button>
				</div>
			</form>
		</div>
	)
}

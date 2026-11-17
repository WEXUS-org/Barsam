'use client'

import React, { useState, useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
	createArticleAction,
	updateArticleAction,
} from '@/actions/article.actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import Link from 'next/link'
import { ArrowRight, Eye, Code2 } from 'lucide-react'
import { IArticle } from '@/types/domain'

interface ArticleFormProps {
	article?: IArticle | null
}

export function ArticleForm({ article }: ArticleFormProps) {
	const router = useRouter()
	const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor')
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

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							آدرس تصویر شاخص (URL)
						</label>
						<Input
							name="coverImage"
							dir="ltr"
							value={formData.coverImage}
							onChange={handleChange}
							placeholder="https://example.com/cover.jpg"
						/>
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

					{/* Markdown / Text Content with Preview Tabs */}
					<div className="sm:col-span-2 space-y-2">
						<div className="flex items-center justify-between border-b border-gray-100 pb-2">
							<label className="block text-xs font-semibold text-gray-700">
								متن اصلی مقاله
							</label>
							<div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg text-xs">
								<button
									type="button"
									onClick={() => setActiveTab('editor')}
									className={`flex items-center gap-1 min-h-[44px] px-3 rounded-md transition ${
										activeTab === 'editor'
											? 'bg-white font-bold text-[#0B132B] shadow-sm'
											: 'text-gray-500 hover:text-gray-900'
									}`}
								>
									<Code2 className="h-3.5 w-3.5" />
									<span>ویرایشگر</span>
								</button>
								<button
									type="button"
									onClick={() => setActiveTab('preview')}
									className={`flex items-center gap-1 min-h-[44px] px-3 rounded-md transition ${
										activeTab === 'preview'
											? 'bg-white font-bold text-[#0B132B] shadow-sm'
											: 'text-gray-500 hover:text-gray-900'
									}`}
								>
									<Eye className="h-3.5 w-3.5" />
									<span>پیش‌نمایش زنده</span>
								</button>
							</div>
						</div>

						<textarea
							name="content"
							rows={12}
							value={content}
							onChange={(e) => setContent(e.target.value)}
							placeholder="متن مقاله را اینجا وارد نمایید (پشتیبانی از ساختار پاراگراف و نشانه‌گذاری)..."
							className={`w-full rounded-2xl border border-gray-200 bg-white p-4 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10 leading-relaxed font-sans ${
								activeTab === 'editor' ? 'block' : 'hidden'
							}`}
							required
						/>
						{activeTab === 'preview' && (
							<div className="min-h-[280px] rounded-2xl border border-gray-100 bg-[#F8FAFC] p-6 text-xs text-gray-800 leading-relaxed whitespace-pre-wrap">
								{content ||
									'متنی برای پیش‌نمایش وارد نشده است.'}
							</div>
						)}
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

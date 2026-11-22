'use client'

import React, { useRef, useState } from 'react'
import {
	Bold,
	Italic,
	Heading1,
	Heading2,
	Heading3,
	List,
	ListOrdered,
	Quote,
	Image as ImageIcon,
	Link as LinkIcon,
	Undo2,
	Redo2,
	Code,
	Loader2,
	Upload,
	Eye,
	Edit3,
} from 'lucide-react'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getPresignedUploadUrlAction } from '@/actions/media.actions'
import { optimizeImage } from '@/lib/image-optimizer'

interface RichTextEditorProps {
	value: string
	onChange: (value: string) => void
	name?: string
	placeholder?: string
}

export function RichTextEditor({
	value,
	onChange,
	name = 'content',
	placeholder = 'متن و محتوای کامل مقاله را اینجا بنویسید...',
}: RichTextEditorProps) {
	const textareaRef = useRef<HTMLTextAreaElement>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)

	const [history, setHistory] = useState<string[]>([value || ''])
	const [historyIndex, setHistoryIndex] = useState(0)

	const [isImageModalOpen, setIsImageModalOpen] = useState(false)
	const [imageUrl, setImageUrl] = useState('')
	const [imageAlt, setImageAlt] = useState('')
	const [isUploading, setIsUploading] = useState(false)

	const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
	const [linkUrl, setLinkUrl] = useState('')
	const [linkText, setLinkText] = useState('')

	const [viewMode, setViewMode] = useState<'write' | 'preview'>('write')

	const updateContentWithHistory = (newVal: string) => {
		const newHist = history.slice(0, historyIndex + 1)
		newHist.push(newVal)
		setHistory(newHist)
		setHistoryIndex(newHist.length - 1)
		onChange(newVal)
	}

	const handleUndo = () => {
		if (historyIndex > 0) {
			const prevVal = history[historyIndex - 1]
			setHistoryIndex(historyIndex - 1)
			onChange(prevVal)
		}
	}

	const handleRedo = () => {
		if (historyIndex < history.length - 1) {
			const nextVal = history[historyIndex + 1]
			setHistoryIndex(historyIndex + 1)
			onChange(nextVal)
		}
	}

	const insertTag = (prefix: string, suffix: string = '') => {
		const textarea = textareaRef.current
		if (!textarea) return

		const start = textarea.selectionStart
		const end = textarea.selectionEnd
		const currentText = value || ''
		const selected = currentText.substring(start, end)

		const replacement = `${prefix}${selected}${suffix}`
		const newText =
			currentText.substring(0, start) +
			replacement +
			currentText.substring(end)

		updateContentWithHistory(newText)

		setTimeout(() => {
			textarea.focus()
			textarea.setSelectionRange(
				start + prefix.length,
				start + prefix.length + selected.length,
			)
		}, 0)
	}

	const insertBlock = (prefix: string, suffix: string = '', defaultText: string = 'متن دلخواه') => {
		const textarea = textareaRef.current
		if (!textarea) return

		const start = textarea.selectionStart
		const end = textarea.selectionEnd
		const currentText = value || ''
		const selected = currentText.substring(start, end)

		const leadNewLine = start > 0 && currentText[start - 1] !== '\n' ? '\n\n' : ''
		const trailNewLine = end < currentText.length && currentText[end] !== '\n' ? '\n\n' : ''

		const innerText = suffix ? (selected || defaultText) : selected
		const replacement = `${leadNewLine}${prefix}${innerText}${suffix}${trailNewLine}`
		const newText =
			currentText.substring(0, start) +
			replacement +
			currentText.substring(end)

		updateContentWithHistory(newText)

		setTimeout(() => {
			textarea.focus()
			textarea.setSelectionRange(
				start + leadNewLine.length + prefix.length,
				start + leadNewLine.length + prefix.length + innerText.length,
			)
		}, 0)
	}

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

		setIsUploading(true)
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
				setIsUploading(false)
				return
			}

			const uploadRes = await fetch(res.data.uploadUrl, {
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

			setImageUrl(res.data.publicUrl)
			if (!imageAlt) {
				setImageAlt(file.name.replace(/\.[^/.]+$/, ''))
			}
			toast.success('تصویر با موفقیت بارگذاری شد.')
		} catch (err: any) {
			toast.error('خطای شبکه در بارگذاری تصویر.')
		} finally {
			setIsUploading(false)
		}
	}

	const handleConfirmImageInsert = (e?: React.MouseEvent) => {
		if (e) {
			e.preventDefault()
			e.stopPropagation()
		}
		if (!imageUrl.trim()) {
			toast.error('لطفاً آدرس تصویر را وارد کنید یا فایل انتخاب فرمایید.')
			return
		}

		const alt = imageAlt.trim() || 'تصویر مقاله'
		const imageHtml = `\n<figure class="my-6 text-center"><img src="${imageUrl.trim()}" alt="${alt}" class="rounded-2xl mx-auto shadow-sm max-w-full h-auto" /><figcaption class="text-xs text-gray-400 mt-2">${alt}</figcaption></figure>\n`

		insertBlock(imageHtml, '')
		setIsImageModalOpen(false)
		setImageUrl('')
		setImageAlt('')
	}

	const handleConfirmLinkInsert = (e?: React.MouseEvent) => {
		if (e) {
			e.preventDefault()
			e.stopPropagation()
		}
		if (!linkUrl.trim()) {
			toast.error('لطفاً آدرس اینترنتی پیوند را وارد فرمایید.')
			return
		}

		const text = linkText.trim() || linkUrl.trim()
		const linkHtml = `<a href="${linkUrl.trim()}" target="_blank" rel="noopener noreferrer" class="text-secondary font-semibold hover:underline">${text}</a>`

		insertTag(linkHtml, '')
		setIsLinkModalOpen(false)
		setLinkUrl('')
		setLinkText('')
	}

	return (
		<div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm transition focus-within:border-[#0B132B] focus-within:ring-2 focus-within:ring-[#0B132B]/10">
			{/* Hidden form input to submit HTML value */}
			<input type="hidden" name={name} value={value} />

			{/* Top Bar with Mode Switcher & Tools */}
			<div className="bg-[#F8FAFC] border-b border-gray-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 select-none">
				<div className="flex flex-wrap items-center gap-1">
					{/* Text Style Group */}
					<div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-xs">
						<button
							type="button"
							onClick={() => insertTag('<strong>', '</strong>')}
							title="Bold (ضخیم)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Bold className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() => insertTag('<em>', '</em>')}
							title="Italic (مورب)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Italic className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() => insertTag('<mark class="bg-amber-100 px-1 rounded">', '</mark>')}
							title="Highlight (برجسته‌سازی)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Code className="w-4 h-4" />
						</button>
					</div>

					{/* Headings Group */}
					<div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-xs">
						<button
							type="button"
							onClick={() => insertBlock('<h2 class="text-xl sm:text-2xl font-bold text-[#0B132B] my-4">', '</h2>')}
							title="Heading 2 (تیتر اصلی)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Heading1 className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() => insertBlock('<h3 class="text-lg sm:text-xl font-bold text-[#0B132B] my-3">', '</h3>')}
							title="Heading 3 (تیتر فرعی)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Heading2 className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() => insertBlock('<h4 class="text-base sm:text-lg font-bold text-[#0B132B] my-2">', '</h4>')}
							title="Heading 4 (زیرتیتر)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Heading3 className="w-4 h-4" />
						</button>
					</div>

					{/* Lists & Quotes Group */}
					<div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-xs">
						<button
							type="button"
							onClick={() =>
								insertBlock(
									'<ul class="list-disc list-inside space-y-1 my-3">\n  <li>',
									'</li>\n  <li>مورد دوم</li>\n</ul>',
								)
							}
							title="Bullet List (فهرست نقطه‌ای)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<List className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() =>
								insertBlock(
									'<ol class="list-decimal list-inside space-y-1 my-3">\n  <li>',
									'</li>\n  <li>مورد دوم</li>\n</ol>',
								)
							}
							title="Numbered List (فهرست شماره‌دار)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<ListOrdered className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={() =>
								insertBlock(
									'<blockquote class="border-r-4 border-secondary bg-gray-50 p-4 rounded-xl my-4 text-gray-700 font-medium">\n  ',
									'\n</blockquote>',
								)
							}
							title="Blockquote (نقل‌قول)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<Quote className="w-4 h-4" />
						</button>
					</div>

					{/* Media & Link Group */}
					<div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-xs">
						<button
							type="button"
							onClick={() => setIsImageModalOpen(true)}
							title="Insert Image (درج یا بارگذاری تصویر)"
							className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-semibold text-xs transition"
						>
							<ImageIcon className="w-4 h-4" />
							<span>افزودن تصویر</span>
						</button>
						<button
							type="button"
							onClick={() => {
								const selected = value.substring(
									textareaRef.current?.selectionStart || 0,
									textareaRef.current?.selectionEnd || 0,
								)
								if (selected) setLinkText(selected)
								setIsLinkModalOpen(true)
							}}
							title="Insert Link (درج پیوند)"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 transition"
						>
							<LinkIcon className="w-4 h-4" />
						</button>
					</div>

					{/* Undo / Redo */}
					<div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-xs">
						<button
							type="button"
							onClick={handleUndo}
							disabled={historyIndex <= 0}
							title="Undo"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition"
						>
							<Undo2 className="w-4 h-4" />
						</button>
						<button
							type="button"
							onClick={handleRedo}
							disabled={historyIndex >= history.length - 1}
							title="Redo"
							className="p-1.5 rounded text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition"
						>
							<Redo2 className="w-4 h-4" />
						</button>
					</div>
				</div>

				{/* Write / Preview Tab Switcher */}
				<div className="flex items-center bg-gray-200/80 p-0.5 rounded-xl text-xs">
					<button
						type="button"
						onClick={() => setViewMode('write')}
						className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition font-medium ${
							viewMode === 'write'
								? 'bg-white text-[#0B132B] font-bold shadow-xs'
								: 'text-gray-600 hover:text-gray-900'
						}`}
					>
						<Edit3 className="w-3.5 h-3.5" />
						<span>ویرایش</span>
					</button>
					<button
						type="button"
						onClick={() => setViewMode('preview')}
						className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition font-medium ${
							viewMode === 'preview'
								? 'bg-white text-[#0B132B] font-bold shadow-xs'
								: 'text-gray-600 hover:text-gray-900'
						}`}
					>
						<Eye className="w-3.5 h-3.5" />
						<span>پیش‌نمایش</span>
					</button>
				</div>
			</div>

			{/* Editor Content Area */}
			{viewMode === 'write' ? (
				<textarea
					ref={textareaRef}
					rows={14}
					value={value}
					onChange={(e) => updateContentWithHistory(e.target.value)}
					placeholder={placeholder}
					className="w-full p-4 text-xs sm:text-sm text-[#0B132B] placeholder:text-gray-400 focus:outline-none leading-loose font-sans border-0 resize-y min-h-[320px]"
					dir="rtl"
				/>
			) : (
				<div className="p-6 min-h-[320px] bg-[#FAFBFD] overflow-y-auto">
					<div
						className="prose prose-slate max-w-none text-xs sm:text-sm leading-loose text-gray-800 space-y-3"
						dangerouslySetInnerHTML={{
							__html: value || '<p class="text-gray-400 italic">محتوایی برای پیش‌نمایش وارد نشده است.</p>',
						}}
					/>
				</div>
			)}

			{/* Image Modal */}
			<Modal
				isOpen={isImageModalOpen}
				onClose={() => setIsImageModalOpen(false)}
				title="درج تصویر در متن مقاله"
				description="می‌توانید فایلی را از کامپیوتر خود بارگذاری کنید یا آدرس مستقیم تصویر را وارد فرمایید."
			>
				<div className="space-y-4 pt-2">
					{/* Upload Option */}
					<div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 text-center bg-gray-50/50 hover:bg-gray-50 transition">
						<input
							type="file"
							ref={fileInputRef}
							onChange={handleFileUpload}
							accept="image/*"
							className="hidden"
						/>
						<button
							type="button"
							onClick={() => fileInputRef.current?.click()}
							disabled={isUploading}
							className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition shadow-xs"
						>
							{isUploading ? (
								<>
									<Loader2 className="w-4 h-4 animate-spin text-secondary" />
									<span>در حال بارگذاری در فضای ابری...</span>
								</>
							) : (
								<>
									<Upload className="w-4 h-4 text-secondary" />
									<span>انتخاب فایل تصویر از دستگاه</span>
								</>
							)}
						</button>
						<p className="text-[11px] text-gray-400 mt-2">
							پشتیبانی از فرمت‌های PNG, JPG, WebP تا سقف ۱۰ مگابایت
						</p>
					</div>

					<div className="relative flex items-center justify-center my-3">
						<span className="bg-white px-3 text-[11px] text-gray-400">یا نشانی مستقیم اینترنتی</span>
						<div className="absolute inset-0 flex items-center -z-10">
							<div className="w-full border-t border-gray-200"></div>
						</div>
					</div>

					<div className="space-y-1.5">
						<label className="block text-xs font-semibold text-gray-700">
							آدرس تصویر (URL)
						</label>
						<Input
							value={imageUrl}
							onChange={(e) => setImageUrl(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									e.stopPropagation()
									handleConfirmImageInsert()
								}
							}}
							placeholder="https://example.com/image.jpg"
							dir="ltr"
						/>
					</div>

					<div className="space-y-1.5">
						<label className="block text-xs font-semibold text-gray-700">
							عنوان یا توضیح تصویر (Alt)
						</label>
						<Input
							value={imageAlt}
							onChange={(e) => setImageAlt(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									e.stopPropagation()
									handleConfirmImageInsert()
								}
							}}
							placeholder="مثال: تحویل خودرو تسهیلاتی برسام"
						/>
					</div>

					{imageUrl && (
						<div className="rounded-xl border border-gray-100 p-2 bg-gray-50 flex items-center gap-3">
							<img
								src={imageUrl}
								alt="Preview"
								className="w-16 h-12 object-cover rounded-lg border border-gray-200"
							/>
							<div className="text-[11px] truncate text-gray-500">
								آماده درج در متن مقاله
							</div>
						</div>
					)}

					<div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
						<Button
							type="button"
							variant="outline"
							onClick={() => setIsImageModalOpen(false)}
						>
							انصراف
						</Button>
						<Button
							type="button"
							onClick={handleConfirmImageInsert}
							disabled={!imageUrl.trim() || isUploading}
						>
							درج در متن
						</Button>
					</div>
				</div>
			</Modal>

			{/* Link Modal */}
			<Modal
				isOpen={isLinkModalOpen}
				onClose={() => setIsLinkModalOpen(false)}
				title="درج پیوند (Link)"
				description="آدرس و عنوان پیوند مورد نظر را وارد نمایید."
			>
				<div className="space-y-4 pt-2">
					<div className="space-y-1.5">
						<label className="block text-xs font-semibold text-gray-700">
							متن نمایشی پیوند
						</label>
						<Input
							value={linkText}
							onChange={(e) => setLinkText(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									e.stopPropagation()
									handleConfirmLinkInsert()
								}
							}}
							placeholder="مثال: مطالعه شرایط ثبت‌نام"
						/>
					</div>

					<div className="space-y-1.5">
						<label className="block text-xs font-semibold text-gray-700">
							آدرس اینترنتی پیوند (URL)
						</label>
						<Input
							value={linkUrl}
							onChange={(e) => setLinkUrl(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									e.stopPropagation()
									handleConfirmLinkInsert()
								}
							}}
							placeholder="https://example.com"
							dir="ltr"
						/>
					</div>

					<div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
						<Button
							type="button"
							variant="outline"
							onClick={() => setIsLinkModalOpen(false)}
						>
							انصراف
						</Button>
						<Button
							type="button"
							onClick={handleConfirmLinkInsert}
							disabled={!linkUrl.trim()}
						>
							افزودن پیوند
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	)
}

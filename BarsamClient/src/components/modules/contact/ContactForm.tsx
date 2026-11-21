'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { submitContactAction } from '@/actions/contact.actions'
import { toLatinDigits } from '@/lib/utils'
import { Send } from 'lucide-react'

export function ContactForm() {
	const [fullName, setFullName] = React.useState('')
	const [phone, setPhone] = React.useState('')
	const [subject, setSubject] = React.useState('leasing-plans')
	const [message, setMessage] = React.useState('')
	const [honeypot, setHoneypot] = React.useState('')
	const [isSubmitting, setIsSubmitting] = React.useState(false)
	const [errors, setErrors] = React.useState<Record<string, boolean>>({})

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		const newErrors: Record<string, boolean> = {}

		if (!fullName || fullName.trim().length < 2) {
			newErrors.fullName = true
			toast.error('لطفاً نام و نام خانوادگی خود را وارد کنید.')
		}
		const cleanPhone = toLatinDigits(phone).trim()
		if (!cleanPhone || !/^(?:09|\+989)\d{9}$/.test(cleanPhone)) {
			newErrors.phone = true
			toast.error('شماره تماس وارد شده معتبر نیست (مثال: 09123456789)')
		}
		if (!message || message.trim().length < 5) {
			newErrors.message = true
			toast.error('متن پیام باید حداقل ۵ کاراکتر باشد.')
		}

		if (Object.keys(newErrors).length > 0) {
			setErrors(newErrors)
			return
		}

		setErrors({})
		setIsSubmitting(true)
		const formData = new FormData()
		formData.append('fullName', fullName.trim())
		formData.append('phone', cleanPhone)
		formData.append('subject', subject)
		formData.append('message', message.trim())
		formData.append('website_hp', honeypot)

		const result = await submitContactAction(null, formData)
		setIsSubmitting(false)

		if (result.success) {
			toast.success(
				'پیام شما با موفقیت ارسال شد؛ کارشناسان برسام به‌زودی با شما تماس خواهند گرفت.',
			)
			setFullName('')
			setPhone('')
			setMessage('')
			setHoneypot('')
		} else {
			toast.error(
				'خطا در ثبت پیام. لطفاً صحت اطلاعات وارد شده را بررسی نموده و مجدداً تلاش فرمایید.',
			)
		}
	}

	return (
		<div className="glass-crystal rounded-3xl p-6 sm:p-10 h-full flex flex-col justify-between">
			<div>
				<h2 className="text-xl font-bold text-primary mb-6">ارسال پیام یا درخواست مشاوره</h2>

				<form onSubmit={handleSubmit} noValidate className="space-y-4">
				{/* Invisible honeypot field for anti-spam bot trap */}
				<div
					className="opacity-0 absolute -z-50 select-none pointer-events-none h-0 w-0 overflow-hidden"
					aria-hidden="true"
					tabIndex={-1}
				>
					<label htmlFor="website_hp">Do not fill this field</label>
					<input
						type="text"
						id="website_hp"
						name="website_hp"
						value={honeypot}
						onChange={(e) => setHoneypot(e.target.value)}
						tabIndex={-1}
						autoComplete="off"
					/>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">
						نام و نام خانوادگی
					</label>
					<Input
						value={fullName}
						hasError={errors.fullName}
						onChange={(e) => {
							setFullName(e.target.value)
							if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: false }))
						}}
						placeholder="مثال: علی محمدی"
						required
					/>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">
						شماره تماس (جهت بازخورد)
					</label>
					<Input
						value={phone}
						hasError={errors.phone}
						onChange={(e) => {
							setPhone(toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 11))
							if (errors.phone) setErrors((prev) => ({ ...prev, phone: false }))
						}}
						placeholder="09123456789"
						dir="ltr"
						maxLength={11}
						required
					/>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">موضوع پیام</label>
					<select
						value={subject}
						onChange={(e) => setSubject(e.target.value)}
						className="w-full min-h-[44px] px-4 rounded-xl bg-white/80 text-primary text-sm outline-none border border-slate-200/80 focus:border-secondary focus:ring-1 focus:ring-secondary focus:bg-white cursor-pointer transition-all shadow-2xs"
					>
						<option value="leasing-plans">استعلام شرایط طرح‌های تسهیلاتی</option>
						<option value="tracking">پیگیری وضعیت پرونده اعتباری</option>
						<option value="partnership">همکاری تجاری و سازمانی</option>
						<option value="other">سایر پیشنهادات و انتقادات</option>
					</select>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">متن پیام شما</label>
					<textarea
						value={message}
						onChange={(e) => {
							setMessage(e.target.value)
							if (errors.message) setErrors((prev) => ({ ...prev, message: false }))
						}}
						rows={4}
						placeholder="متن پیام، سوال یا شرح درخواست خود را بنویسید..."
						className={`w-full p-4 rounded-xl bg-white/80 text-primary text-sm outline-none border transition-all shadow-2xs ${
							errors.message
								? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger animate-shake'
								: 'border-slate-200/80 focus:border-secondary focus:ring-1 focus:ring-secondary focus:bg-white'
						}`}
						required
					/>
				</div>

				<Button
					type="submit"
					size="lg"
					className="w-full bg-primary text-white shadow-[0_8px_20px_-4px_rgba(11,19,43,0.3)] hover:bg-[#162244] hover:shadow-[0_12px_25px_-4px_rgba(11,19,43,0.4)] transition-all"
					isLoading={isSubmitting}
				>
					<Send className="w-4 h-4 me-2 text-secondary" />
					ارسال پیام به کارشناسان
				</Button>
			</form>
			</div>
		</div>
	)
}

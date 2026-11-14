'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { TrackingTimeline } from '@/components/modules/tracking/TrackingTimeline'
import { trackApplicationAction } from '@/actions/application.actions'
import { formatJalaliDate, toLatinDigits } from '@/lib/utils'
import { Search, FileText } from 'lucide-react'
import { ITrackingResult } from '@/types/api'

export function TrackingSearchBox() {
	const [trackingNumber, setTrackingNumber] = React.useState('')
	const [isLoading, setIsLoading] = React.useState(false)
	const [hasError, setHasError] = React.useState(false)
	const [result, setResult] = React.useState<ITrackingResult | null>(null)

	const handleSearch = async (e: React.FormEvent) => {
		e.preventDefault()
		const clean = toLatinDigits(trackingNumber).trim().toUpperCase()

		if (!clean) {
			setHasError(true)
			toast.error('لطفاً شماره پرونده خود را وارد کنید.')
			return
		}

		if (!/^BRS-\d{4}-[A-Z0-9]{4,6}$/.test(clean)) {
			setHasError(true)
			toast.error('فرمت شماره پرونده نامعتبر است (مثال: BRS-1405-XXXXX)')
			return
		}

		setHasError(false)
		setIsLoading(true)
		const res = await trackApplicationAction(clean)
		setIsLoading(false)

		if (res.success && res.data) {
			setResult(res.data)
			toast.success('وضعیت پرونده با موفقیت بازیابی شد.')
		} else {
			setResult(null)
			const isRateLimited =
				res.status === 429 ||
				res.message?.toLowerCase().includes('too many') ||
				res.message?.includes('429')

			if (isRateLimited) {
				toast.error(
					'تعداد استعلام‌های شما بیش از حد مجاز است. لطفاً یک دقیقه دیگر تلاش فرمایید.',
				)
			} else if (res.status === 404 || res.message?.toLowerCase().includes('not found')) {
				toast.error('پرونده‌ای با این مشخصات یافت نشد یا شماره پیگیری نادرست است.')
			} else {
				toast.error(res.message || 'خطا در استعلام پرونده. لطفاً مجدداً تلاش فرمایید.')
			}
		}
	}

	return (
		<>
			{/* Search Box */}
			<div className="max-w-xl mx-auto bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 mb-8">
				<form onSubmit={handleSearch} noValidate className="space-y-4">
					<div className="space-y-2">
						<label className="block text-sm font-medium text-primary">
							کد رهگیری پرونده
						</label>
						<Input
							value={trackingNumber}
							hasError={hasError}
							onChange={(e) => {
								setTrackingNumber(toLatinDigits(e.target.value).toUpperCase())
								if (hasError) setHasError(false)
							}}
							placeholder="BRS-1405-XXXXX"
							dir="ltr"
							className="font-mono text-center tracking-widest text-lg h-12"
						/>
					</div>
					<Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
						<Search className="w-4 h-4 me-2" />
						استعلام وضعیت پرونده
					</Button>
				</form>
			</div>

			{/* Search Result Card & Timeline */}
			{result && (
				<div className="max-w-3xl mx-auto bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 space-y-6">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-outline-variant/40 gap-4">
						<div className="space-y-1">
							<span className="text-xs text-text-muted block">نام متقاضی</span>
							<strong className="text-base text-primary">{result.maskedName}</strong>
						</div>
						<div className="space-y-1">
							<span className="text-xs text-text-muted block">طرح تسهیلاتی</span>
							<strong className="text-base text-primary">
								{!result.planTitle ||
								result.planTitle === 'General Financing Plan' ||
								result.planTitle === 'General Application'
									? 'طرح عمومی تسهیلات برسام'
									: result.planTitle}
							</strong>
						</div>
						<div className="space-y-1">
							<span className="text-xs text-text-muted block">تاریخ ثبت</span>
							<strong className="text-sm text-text-muted block">
								{formatJalaliDate(result.createdAt)}
							</strong>
						</div>
					</div>

					{result.notes && (
						<div className="p-4 rounded-2xl bg-canvas text-xs text-text-muted leading-relaxed flex items-start gap-2 border border-outline-variant/40">
							<FileText className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
							<span>{result.notes}</span>
						</div>
					)}

					<TrackingTimeline timelineStep={result.timelineStep} status={result.status} />
				</div>
			)}
		</>
	)
}

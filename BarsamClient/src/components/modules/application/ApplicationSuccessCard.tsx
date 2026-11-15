'use client'

import * as React from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { CheckCircle2, Copy, Search, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ApplicationSuccessCardProps {
	trackingNumber: string
	onReset: () => void
}

export function ApplicationSuccessCard({ trackingNumber, onReset }: ApplicationSuccessCardProps) {
	const handleCopy = () => {
		navigator.clipboard.writeText(trackingNumber)
		toast.success('کد رهگیری در حافظه کپی شد.')
	}

	return (
		<div className="w-full bg-surface rounded-3xl p-6 sm:p-10 shadow-sm border border-outline-variant/60 text-center space-y-6">
			<div className="w-16 h-16 rounded-full bg-tertiary/10 text-tertiary flex items-center justify-center mx-auto">
				<CheckCircle2 className="w-8 h-8" />
			</div>

			<div className="space-y-2">
				<h3 className="text-xl sm:text-2xl font-bold text-primary">
					درخواست تسهیلات شما با موفقیت ثبت شد
				</h3>
				<p className="text-sm text-text-muted max-w-md mx-auto leading-relaxed">
					پرونده اعتباری شما تشکیل شده و توسط کارشناسان برسام بازرگان بررسی خواهد شد.
					وضعیت پرونده را از طریق کد رهگیری پیگیری فرمایید.
				</p>
			</div>

			{/* Tracking Number Box */}
			<div className="max-w-md mx-auto bg-canvas rounded-2xl p-4 sm:p-5 border border-outline-variant/60 flex items-center justify-between gap-4">
				<div className="text-start">
					<span className="text-xs text-text-muted block">کد رهگیری پرونده</span>
					<strong className="text-lg sm:text-xl font-mono text-primary tracking-widest dir-ltr inline-block">
						{trackingNumber}
					</strong>
				</div>
				<button
					type="button"
					onClick={handleCopy}
					className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-surface border border-outline-variant/60 hover:bg-surface-container flex items-center justify-center gap-1.5 text-xs font-medium text-primary transition-colors shadow-sm"
					aria-label="کپی کد رهگیری"
				>
					<Copy className="w-4 h-4 text-secondary" />
					<span className="hidden sm:inline">کپی کد</span>
				</button>
			</div>

			<div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
				{/* Temporarily commented out tracking link per user request */}
				{/* <Link href="/tracking" className="w-full sm:w-auto">
					<Button size="md" variant="primary" className="w-full">
						<Search className="w-4 h-4 me-2" />
						پیگیری وضعیت در سامانه
					</Button>
				</Link> */}
				<Button size="md" variant="primary" onClick={onReset} className="w-full sm:w-auto">
					<ArrowRight className="w-4 h-4 me-2" />
					ثبت درخواست جدید
				</Button>
			</div>
		</div>
	)
}

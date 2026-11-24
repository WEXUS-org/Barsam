'use client'

import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useApplicationModal } from '@/context/ApplicationModalContext'

interface PlanCardProps {
	plan: {
		_id: string
		title: string
		slug?: string
		subtitle?: string
		category?: string
		acceptanceStatus?: 'ACCEPTING' | 'PAUSED' | 'COMPLETED' | string
		acceptanceStatusText?: string
		maxAmountTomans?: number
		maxAmountText?: string
		minRepaymentMonths?: number | null
		maxRepaymentMonths?: number | null
		repaymentText?: string
		prepaymentText?: string
		guaranteeText?: string
		description?: string
		requiredDocuments?: string[]
	}
	index?: number
}

interface ThemeStyles {
	statusDot: string
	statusText: string
	statusBadge: string
	titleColor: string
	descColor: string
	divideColor: string
	dtColor: string
	amountColor: string
	ddColor: string
	buttonBg: string
	buttonText: string
	buttonHover: string
}

const CARD_THEME: ThemeStyles = {
	statusDot: 'bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.7)]',
	statusText: 'text-[#8C7117]',
	statusBadge: 'bg-[#FDFBF5] border border-[#D4AF37]/30 text-[#8C7117]',
	titleColor: 'text-[#0B132B]',
	descColor: 'text-text-muted',
	divideColor: 'divide-slate-100',
	dtColor: 'text-[#5A6A80]',
	amountColor: 'text-[#0B132B] font-extrabold text-xs sm:text-sm',
	ddColor: 'text-[#1E293B] font-semibold text-xs sm:text-sm',
	buttonBg: 'bg-[#0B132B]',
	buttonText: 'text-white',
	buttonHover: 'hover:bg-[#162244] hover:shadow-[0_8px_20px_rgba(11,19,43,0.3)]',
}

export function PlanCard({ plan }: PlanCardProps) {
	const theme = CARD_THEME
	const { openModal } = useApplicationModal()

	let statusText = plan.acceptanceStatusText
	let statusDot = theme.statusDot
	let statusBadge = theme.statusBadge

	if (plan.acceptanceStatus === 'COMPLETED') {
		statusText = 'تکمیل ظرفیت'
		statusDot = 'bg-gray-400'
		statusBadge = 'bg-gray-50 border border-gray-200 text-gray-500'
	} else if (plan.acceptanceStatus === 'PAUSED') {
		statusText = 'توقف موقت پذیرش'
		statusDot = 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.5)]'
		statusBadge = 'bg-amber-50 border border-amber-200 text-amber-700'
	} else if (
		!statusText ||
		statusText === 'ACCEPTING' ||
		statusText === 'Accepting Applications'
	) {
		statusText = 'در حال پذیرش متقاضی'
	}

	const maxAmount =
		plan.maxAmountText ||
		(plan.maxAmountTomans
			? `تا ${formatPrice(plan.maxAmountTomans)} تومان`
			: 'متناسب با اعتبارسنجی')

	const repayment =
		plan.repaymentText ||
		(plan.minRepaymentMonths && plan.maxRepaymentMonths
			? `${plan.minRepaymentMonths} الی ${plan.maxRepaymentMonths} ماهه`
			: plan.minRepaymentMonths
				? `حداقل ${plan.minRepaymentMonths} ماهه`
				: plan.maxRepaymentMonths
					? `حداکثر ${plan.maxRepaymentMonths} ماهه`
					: '۱۲، ۲۴ یا ۳۶ ماهه')

	const prepayment =
		plan.prepaymentText || 'مطابق ضوابط اعتبارسنجی'

	const guarantee =
		plan.guaranteeText || 'مطابق ضوابط اعتبارسنجی'

	return (
		<article
			className="glass-crystal glass-crystal-hover rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full"
		>
			<div className="space-y-4">
				{/* Top Status Badge */}
				<div className="flex items-center justify-start text-xs sm:text-sm">
					<span
						className={`inline-flex items-center gap-2 font-semibold text-xs px-3 py-1 rounded-full ${statusBadge}`}
					>
						<span className={`w-2 h-2 rounded-full ${statusDot}`} />
						<span>{statusText}</span>
					</span>
				</div>

				{/* Title & Description with consistent min-height for uniform card alignment */}
				<div className="space-y-1.5 min-h-[5rem]">
					<h3
						className={`text-lg sm:text-xl font-bold leading-snug break-words line-clamp-2 ${theme.titleColor}`}
						title={plan.title}
					>
						{plan.title}
					</h3>
					<p
						className={`text-xs sm:text-sm leading-relaxed line-clamp-2 break-words ${theme.descColor}`}
						title={plan.subtitle || plan.description}
					>
						{plan.subtitle || plan.description || '\u00A0'}
					</p>
				</div>

				{/* Structured Key-Value Pairs */}
				<dl className={`pt-2 divide-y ${theme.divideColor} text-xs sm:text-sm`}>
					<div className="py-2.5 flex justify-between items-start gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap pt-0.5`}>
							سقف تسهیلات
						</dt>
						<dd className={`${theme.amountColor} text-end leading-relaxed break-words`}>
							{maxAmount}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-start gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap pt-0.5`}>
							مدت بازپرداخت
						</dt>
						<dd className={`${theme.ddColor} text-end leading-relaxed break-words`}>
							{repayment}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-start gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap pt-0.5`}>
							پیش‌پرداخت / کارمزد
						</dt>
						<dd className={`${theme.ddColor} text-end leading-relaxed break-words`}>
							{prepayment}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-start gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap pt-0.5`}>
							نوع ضمانت
						</dt>
						<dd className={`${theme.ddColor} text-end leading-relaxed break-words`}>
							{guarantee}
						</dd>
					</div>
				</dl>
			</div>

			{/* Stadium CTA Button */}
			<div className="mt-6 pt-2">
				<button
					type="button"
					onClick={() => openModal(plan._id)}
					className={`w-full py-3 px-5 rounded-full font-semibold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all min-h-[44px] select-none cursor-pointer ${theme.buttonBg} ${theme.buttonText} ${theme.buttonHover}`}
				>
					<span>ثبت درخواست این طرح</span>
					<ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
				</button>
			</div>
		</article>
	)
}

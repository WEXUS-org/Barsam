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
	cardBg: string
	borderColor: string
	shadow: string
	statusDot: string
	statusText: string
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
	cardBg: 'bg-white',
	borderColor: 'border-[#EAD7A6] hover:border-[#DEC384]',
	shadow: 'shadow-[0_10px_30px_-10px_rgba(197,155,39,0.08)] hover:shadow-xl',
	statusDot: 'bg-[#C59B27]',
	statusText: 'text-[#7A6117]',
	titleColor: 'text-[#0B132B]',
	descColor: 'text-text-muted',
	divideColor: 'divide-[#EFE1BD]',
	dtColor: 'text-[#7A6117]',
	amountColor: 'text-[#0B132B] font-bold text-xs sm:text-sm',
	ddColor: 'text-[#0B132B] font-medium text-xs sm:text-sm',
	buttonBg: 'bg-[#0B132B]',
	buttonText: 'text-white',
	buttonHover: 'hover:bg-[#1C2541]',
}

export function PlanCard({ plan }: PlanCardProps) {
	const theme = CARD_THEME
	const { openModal } = useApplicationModal()

	let statusText = plan.acceptanceStatusText
	let statusDot = theme.statusDot
	if (plan.acceptanceStatus === 'COMPLETED') {
		statusText = 'تکمیل ظرفیت'
		statusDot = 'bg-gray-400'
	} else if (plan.acceptanceStatus === 'PAUSED') {
		statusText = 'توقف موقت پذیرش'
		statusDot = 'bg-amber-400'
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
			className={`${theme.cardBg} ${theme.borderColor} ${theme.shadow} border rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-1`}
		>
			<div className="space-y-4">
				{/* Top Status Badge */}
				<div className="flex items-center justify-start text-xs sm:text-sm">
					<span
						className={`inline-flex items-center gap-2 font-medium ${theme.statusText}`}
					>
						<span className={`w-2 h-2 rounded-full ${statusDot}`} />
						<span>{statusText}</span>
					</span>
				</div>

				{/* Title & Description with consistent min-height for uniform card alignment */}
				<div className="space-y-1.5 min-h-[4rem]">
					<h3
						className={`text-lg sm:text-xl font-bold leading-snug break-words line-clamp-1 ${theme.titleColor}`}
					>
						{plan.title}
					</h3>
					<p
						className={`text-xs sm:text-sm leading-relaxed line-clamp-2 break-words ${theme.descColor}`}
					>
						{plan.subtitle || plan.description || '\u00A0'}
					</p>
				</div>

				{/* Structured Key-Value Pairs */}
				<dl className={`pt-2 divide-y ${theme.divideColor} text-xs sm:text-sm`}>
					<div className="py-2.5 flex justify-between items-center gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap`}>
							سقف تسهیلات
						</dt>
						<dd className={`${theme.amountColor} text-end truncate`}>
							{maxAmount}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-center gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap`}>
							مدت بازپرداخت
						</dt>
						<dd className={`${theme.ddColor} text-end truncate`}>
							{repayment}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-center gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap`}>
							پیش‌پرداخت / کارمزد
						</dt>
						<dd className={`${theme.ddColor} text-end truncate`}>
							{prepayment}
						</dd>
					</div>
					<div className="py-2.5 flex justify-between items-center gap-3 min-h-[44px]">
						<dt className={`${theme.dtColor} shrink-0 font-medium whitespace-nowrap`}>
							نوع ضمانت
						</dt>
						<dd className={`${theme.ddColor} text-end truncate`}>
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
					className={`w-full py-3 px-5 rounded-full font-semibold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-colors min-h-[44px] select-none cursor-pointer ${theme.buttonBg} ${theme.buttonText} ${theme.buttonHover}`}
				>
					<span>ثبت درخواست این طرح</span>
					<ArrowLeft className="w-4 h-4" />
				</button>
			</div>
		</article>
	)
}

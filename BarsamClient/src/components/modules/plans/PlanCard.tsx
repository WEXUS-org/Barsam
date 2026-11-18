import React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface PlanCardProps {
	plan: {
		_id: string
		title: string
		slug?: string
		subtitle?: string
		category?: string
		acceptanceStatus?: string
		maxAmountTomans?: number
		maxAmountText?: string
		minRepaymentMonths?: number | null
		maxRepaymentMonths?: number | null
		repaymentText?: string
		interestRatePercent?: number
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
	codeText: string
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

const THEMES: ThemeStyles[] = [
	// 0: White (سفید)
	{
		cardBg: 'bg-surface',
		borderColor: 'border-outline-variant/60 hover:border-outline-variant',
		shadow: 'shadow-[0_10px_30px_-10px_rgba(11,19,43,0.05)] hover:shadow-xl',
		statusDot: 'bg-emerald-500',
		statusText: 'text-text-muted',
		codeText: 'text-text-muted font-normal',
		titleColor: 'text-[#0B132B]',
		descColor: 'text-text-muted',
		divideColor: 'divide-surface-dim/70',
		dtColor: 'text-text-muted',
		amountColor: 'text-[#0B132B] font-bold text-base sm:text-lg',
		ddColor: 'text-on-surface font-medium',
		buttonBg: 'bg-[#0B132B]',
		buttonText: 'text-white',
		buttonHover: 'hover:bg-[#1C2541]',
	},
	// 1: Navy (سرمه‌ای)
	{
		cardBg: 'bg-[#0B132B]',
		borderColor: 'border-[#1C2541]',
		shadow: 'shadow-[0_10px_30px_-10px_rgba(11,19,43,0.2)] hover:shadow-2xl',
		statusDot: 'bg-emerald-400',
		statusText: 'text-emerald-400',
		codeText: 'text-white/60 font-normal',
		titleColor: 'text-white',
		descColor: 'text-gray-300',
		divideColor: 'divide-white/10',
		dtColor: 'text-gray-400',
		amountColor: 'text-[#fece57] font-bold text-base sm:text-lg',
		ddColor: 'text-white font-medium',
		buttonBg: 'bg-[#C59B27]',
		buttonText: 'text-[#0B132B] font-bold',
		buttonHover: 'hover:bg-[#d8ab2e]',
	},
	// 2: Gold (طلایی)
	{
		cardBg: 'bg-gradient-to-b from-[#FFFDF7] to-[#FFF9E8]',
		borderColor: 'border-[#EAD7A6] hover:border-[#DEC384]',
		shadow: 'shadow-[0_10px_30px_-10px_rgba(197,155,39,0.08)] hover:shadow-xl',
		statusDot: 'bg-[#C59B27]',
		statusText: 'text-[#7A6117]',
		codeText: 'text-[#7A6117]/80 font-normal',
		titleColor: 'text-[#0B132B]',
		descColor: 'text-text-muted',
		divideColor: 'divide-[#EFE1BD]',
		dtColor: 'text-[#7A6117]',
		amountColor: 'text-[#0B132B] font-bold text-base sm:text-lg',
		ddColor: 'text-[#0B132B] font-medium',
		buttonBg: 'bg-[#0B132B]',
		buttonText: 'text-white',
		buttonHover: 'hover:bg-[#1C2541]',
	},
]

function getPlanCode(category?: string, index: number = 0): string {
	switch (category) {
		case 'VEHICLE_LEASING':
			return 'کد طرح: ۰۱-پ'
		case 'COMMERCIAL_VEHICLE':
			return 'کد طرح: ۰۲-ت'
		case 'WORKING_CAPITAL':
			return 'کد طرح: ۰۳-س'
		default:
			return `کد طرح: ۰${((index % 9) + 1).toLocaleString('fa-IR')}-ب`
	}
}

export function PlanCard({ plan, index = 0 }: PlanCardProps) {
	const theme = THEMES[index % THEMES.length]
	const planCode = getPlanCode(plan.category, index)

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
		plan.category === 'VEHICLE_LEASING'
			? 'حداقل ۴۰ درصد ارزش خودرو'
			: plan.interestRatePercent
				? `${plan.interestRatePercent}٪ مصوب سالیانه`
				: 'متناسب با مدل و سال ساخت'

	const guarantee =
		plan.requiredDocuments && plan.requiredDocuments.length > 0
			? plan.requiredDocuments[0]
			: 'چک صیادی بنفش + اعتبارسنجی'

	return (
		<article
			className={`${theme.cardBg} ${theme.borderColor} ${theme.shadow} border rounded-3xl p-6 sm:p-8 md:p-9 flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-1`}
		>
			<div className="space-y-5">
				{/* Top Status & Plan Code Row */}
				<div className="flex items-center justify-between text-xs sm:text-sm">
					<span
						className={`inline-flex items-center gap-2 font-medium ${theme.statusText}`}
					>
						<span className={`w-2 h-2 rounded-full ${theme.statusDot}`}></span>
						<span>
							{plan.acceptanceStatus === 'PAUSED'
								? 'توقف موقت پذیرش'
								: 'در حال پذیرش متقاضی'}
						</span>
					</span>
					<span className={theme.codeText}>{planCode}</span>
				</div>

				{/* Title & Description */}
				<div className="space-y-2">
					<h3
						className={`text-xl sm:text-2xl font-bold leading-snug break-words ${theme.titleColor}`}
					>
						{plan.title}
					</h3>
					{(plan.subtitle || plan.description) && (
						<p
							className={`text-xs sm:text-sm leading-relaxed line-clamp-3 break-words ${theme.descColor}`}
						>
							{plan.subtitle || plan.description}
						</p>
					)}
				</div>

				{/* Structured Key-Value Pairs */}
				<dl className={`pt-2 divide-y ${theme.divideColor} text-xs sm:text-sm`}>
					<div className="py-3.5 flex justify-between items-center gap-4">
						<dt className={`${theme.dtColor} shrink-0 font-medium`}>سقف تسهیلات</dt>
						<dd className={`${theme.amountColor} text-start`}>{maxAmount}</dd>
					</div>
					<div className="py-3.5 flex justify-between items-center gap-4">
						<dt className={`${theme.dtColor} shrink-0 font-medium`}>مدت بازپرداخت</dt>
						<dd className={`${theme.ddColor} text-start`}>{repayment}</dd>
					</div>
					<div className="py-3.5 flex justify-between items-center gap-4">
						<dt className={`${theme.dtColor} shrink-0 font-medium`}>
							پیش‌پرداخت / کارمزد
						</dt>
						<dd className={`${theme.ddColor} text-start`}>{prepayment}</dd>
					</div>
					<div className="py-3.5 flex justify-between items-center gap-4">
						<dt className={`${theme.dtColor} shrink-0 font-medium`}>نوع ضمانت</dt>
						<dd className={`${theme.ddColor} text-start leading-relaxed`}>
							{guarantee}
						</dd>
					</div>
				</dl>
			</div>

			{/* Stadium CTA Button */}
			<div className="mt-8 pt-2">
				<Link
					href="/#apply"
					className={`w-full py-3.5 px-6 rounded-full font-semibold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-colors min-h-[44px] select-none ${theme.buttonBg} ${theme.buttonText} ${theme.buttonHover}`}
				>
					<span>ثبت درخواست این طرح</span>
					<ArrowLeft className="w-4 h-4" />
				</Link>
			</div>
		</article>
	)
}

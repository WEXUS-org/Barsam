import React from 'react'
import Link from 'next/link'
import { CheckCircle, Calendar, Percent, Banknote, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils'

interface PlanCardProps {
	plan: {
		_id: string
		title: string
		slug?: string
		category?: string
		minAmountTomans?: number
		maxAmountTomans?: number
		minRepaymentMonths?: number
		maxRepaymentMonths?: number
		interestRatePercent?: number
		description?: string
		requiredDocuments?: string[]
	}
}

const CATEGORY_MAP: Record<string, string> = {
	VEHICLE_LEASING: 'لیزینگ خودروهای سواری',
	WORKING_CAPITAL: 'سرمایه در گردش',
	COMMERCIAL_VEHICLE: 'خودروهای کار و تجاری',
	OTHER: 'تسهیلات ویژه',
}

export function PlanCard({ plan }: PlanCardProps) {
	const categoryTitle = CATEGORY_MAP[plan.category || ''] || 'تسهیلات اعتباری'

	return (
		<div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm border border-outline-variant/60 flex flex-col justify-between hover:shadow-md transition-shadow">
			<div>
				{/* Category Badge */}
				<div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
					<span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-secondary-container text-secondary">
						{categoryTitle}
					</span>
					<span className="inline-flex items-center gap-1 text-xs text-tertiary font-medium">
						<span className="w-2 h-2 rounded-full bg-tertiary"></span>
						در حال پذیرش
					</span>
				</div>

				{/* Title (h3 per semantic hierarchy) */}
				<h3 className="text-lg sm:text-xl font-bold text-primary mb-3 leading-snug break-words">
					{plan.title}
				</h3>

				{plan.description && (
					<p className="text-xs sm:text-sm text-text-muted mb-6 leading-relaxed line-clamp-2 break-words">
						{plan.description}
					</p>
				)}

				{/* Key Loan Specs Grid */}
				<div className="grid grid-cols-2 gap-3 mb-6 p-3.5 sm:p-4 rounded-2xl bg-canvas text-xs">
					<div className="space-y-1 min-w-0">
						<div className="flex items-center gap-1.5 text-text-muted">
							<Banknote className="w-3.5 h-3.5 text-secondary shrink-0" />
							<span className="truncate">سقف تسهیلات</span>
						</div>
						<strong className="block text-primary font-bold text-xs sm:text-sm break-words">
							تا {formatPrice(plan.maxAmountTomans || 0)} تومان
						</strong>
					</div>

					<div className="space-y-1 min-w-0">
						<div className="flex items-center gap-1.5 text-text-muted">
							<Calendar className="w-3.5 h-3.5 text-secondary shrink-0" />
							<span className="truncate">مدت بازپرداخت</span>
						</div>
						<strong className="block text-primary font-bold text-xs sm:text-sm break-words">
							{plan.minRepaymentMonths || 6} تا {plan.maxRepaymentMonths || 60} ماه
						</strong>
					</div>

					<div className="space-y-1 min-w-0">
						<div className="flex items-center gap-1.5 text-text-muted">
							<Percent className="w-3.5 h-3.5 text-secondary shrink-0" />
							<span className="truncate">کارمزد سالیانه</span>
						</div>
						<strong className="block text-primary font-bold text-xs sm:text-sm break-words">
							{plan.interestRatePercent || 23}%
						</strong>
					</div>

					<div className="space-y-1 min-w-0">
						<div className="flex items-center gap-1.5 text-text-muted">
							<CheckCircle className="w-3.5 h-3.5 text-secondary shrink-0" />
							<span className="truncate">نوع بازپرداخت</span>
						</div>
						<strong className="block text-primary font-bold text-xs sm:text-sm break-words">
							اقساط ماهانه
						</strong>
					</div>
				</div>
			</div>

			{/* Action Button */}
			<div className="pt-2">
				<Link href={`/?planId=${plan._id}#apply`} className="block w-full">
					<Button
						className="w-full flex items-center justify-center gap-2"
						variant="primary"
						size="md"
					>
						<span>ثبت درخواست این طرح</span>
						<ArrowLeft className="w-4 h-4" />
					</Button>
				</Link>
			</div>
		</div>
	)
}

'use client'

import React from 'react'
import { IPlan } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { PlanActions } from './PlanActions'
import { formatPrice, toPersianDigits } from '@/lib/utils'

interface PlanTableProps {
	plans: IPlan[]
}

const categoryLabels: Record<string, string> = {
	VEHICLE_LEASING: 'لیزینگ خودروهای سواری',
	WORKING_CAPITAL: 'سرمایه در گردش',
	COMMERCIAL_VEHICLE: 'خودروهای کار و تجاری',
	OTHER: 'طرح‌های اختصاصی',
}

function getAcceptanceBadge(plan: IPlan) {
	const status = plan.acceptanceStatus
	let text = plan.acceptanceStatusText

	if (status === 'COMPLETED') {
		if (
			!text ||
			text === 'COMPLETED' ||
			text === 'ACCEPTING' ||
			text === 'Accepting Applications' ||
			text === 'در حال پذیرش متقاضی'
		) {
			text = 'تکمیل ظرفیت'
		}
		return (
			<span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
				{text}
			</span>
		)
	}
	if (status === 'PAUSED') {
		if (
			!text ||
			text === 'PAUSED' ||
			text === 'ACCEPTING' ||
			text === 'Accepting Applications' ||
			text === 'در حال پذیرش متقاضی'
		) {
			text = 'توقف موقت پذیرش'
		}
		return (
			<span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
				{text}
			</span>
		)
	}
	if (!text || text === 'ACCEPTING' || text === 'Accepting Applications') {
		text = 'در حال پذیرش متقاضی'
	}
	return (
		<span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
			{text}
		</span>
	)
}

export function PlanTable({ plans }: PlanTableProps) {
	if (plans.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ طرح تسهیلاتی یافت نشد.
			</div>
		)
	}

	return (
		<>
			{/* Desktop Table View (>= md) */}
			<div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-100 bg-white shadow-sm">
				<table className="min-w-full divide-y divide-gray-100 text-sm">
					<thead className="bg-[#F8FAFC]">
						<tr>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								عنوان طرح
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								دسته‌بندی
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								سقف تسهیلات
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								مدت بازپرداخت
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								وضعیت پذیرش
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								فعال بودن
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								عملیات
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{plans.map((plan) => (
							<tr
								key={plan._id}
								className="hover:bg-gray-50/70 transition"
							>
								<td className="px-5 py-4 font-bold text-gray-900 text-xs">
									<div>
										<span>{plan.title}</span>
										<p className="font-mono text-[11px] text-gray-400 mt-0.5">
											{plan.slug}
										</p>
									</div>
								</td>
								<td className="px-5 py-4 text-xs text-gray-600">
									{categoryLabels[plan.category] ||
										plan.category}
								</td>
								<td className="px-5 py-4 font-semibold text-gray-800 text-xs">
									{plan.maxAmountText ||
										`${formatPrice(plan.maxAmountTomans)} تومان`}
								</td>
								<td className="px-5 py-4 text-xs text-gray-600">
									{plan.repaymentText ||
										(plan.minRepaymentMonths && plan.maxRepaymentMonths
											? `${toPersianDigits(plan.minRepaymentMonths)} تا ${toPersianDigits(plan.maxRepaymentMonths)} ماه`
											: plan.minRepaymentMonths
												? `حداقل ${toPersianDigits(plan.minRepaymentMonths)} ماه`
												: plan.maxRepaymentMonths
													? `حداکثر ${toPersianDigits(plan.maxRepaymentMonths)} ماه`
													: '-')}
								</td>
								<td className="px-5 py-4 text-xs">
									{getAcceptanceBadge(plan)}
								</td>
								<td className="px-5 py-4">
									<Badge
										variant={
											plan.isActive
												? 'success'
												: 'default'
										}
									>
										{plan.isActive ? 'فعال' : 'غیرفعال'}
									</Badge>
								</td>
								<td className="px-5 py-4 text-end">
									<PlanActions plan={plan} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{plans.map((plan) => (
					<div
						key={plan._id}
						className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
					>
						<div className="flex items-center justify-between border-b border-gray-100 pb-3">
							<div>
								<h4 className="font-bold text-sm text-[#0B132B]">
									{plan.title}
								</h4>
								<p className="font-mono text-xs text-gray-400 mt-0.5">
									{plan.slug}
								</p>
							</div>
							<Badge
								variant={plan.isActive ? 'success' : 'default'}
							>
								{plan.isActive ? 'فعال' : 'غیرفعال'}
							</Badge>
						</div>

						<div className="grid grid-cols-2 gap-2 py-3 text-xs">
							<div>
								<span className="text-gray-400">
									دسته‌بندی:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{categoryLabels[plan.category] ||
										plan.category}
								</p>
							</div>
							<div>
								<span className="text-gray-400">
									وضعیت پذیرش:
								</span>
								<div className="mt-0.5">
									{getAcceptanceBadge(plan)}
								</div>
							</div>
							<div>
								<span className="text-gray-400">
									سقف تسهیلات:
								</span>
								<p className="font-bold text-gray-800 mt-0.5">
									{plan.maxAmountText ||
										`${formatPrice(plan.maxAmountTomans)} تومان`}
								</p>
							</div>
							<div>
								<span className="text-gray-400">
									مدت بازپرداخت:
								</span>
								<p className="font-medium text-gray-700 mt-0.5">
									{plan.repaymentText ||
										(plan.minRepaymentMonths && plan.maxRepaymentMonths
											? `${toPersianDigits(plan.minRepaymentMonths)} تا ${toPersianDigits(plan.maxRepaymentMonths)} ماه`
											: plan.minRepaymentMonths
												? `حداقل ${toPersianDigits(plan.minRepaymentMonths)} ماه`
												: plan.maxRepaymentMonths
													? `حداکثر ${toPersianDigits(plan.maxRepaymentMonths)} ماه`
													: '-')}
								</p>
							</div>
						</div>

						<div className="border-t border-gray-100 pt-3 flex items-center justify-end">
							<PlanActions plan={plan} />
						</div>
					</div>
				))}
			</div>
		</>
	)
}

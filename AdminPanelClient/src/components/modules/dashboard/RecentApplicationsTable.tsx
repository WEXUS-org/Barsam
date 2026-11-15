'use client'

import React from 'react'
import Link from 'next/link'
import { IApplication, ApplicationStatus } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { formatJalaliDate, toPersianDigits } from '@/lib/utils'
import { ChevronLeft, ArrowUpRight } from 'lucide-react'

interface RecentApplicationsTableProps {
	applications: IApplication[]
}

const statusMap: Record<
	ApplicationStatus,
	{
		label: string
		variant: 'info' | 'warning' | 'success' | 'danger' | 'default'
	}
> = {
	SUBMITTED: { label: 'ثبت شده', variant: 'info' },
	IN_REVIEW: { label: 'در حال بررسی', variant: 'warning' },
	APPROVED: { label: 'تایید شده', variant: 'success' },
	REJECTED: { label: 'رد شده', variant: 'danger' },
	CANCELLED: { label: 'لغو شده', variant: 'default' },
}

export function RecentApplicationsTable({
	applications,
}: RecentApplicationsTableProps) {
	if (applications.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-8 text-center text-gray-500 shadow-sm">
				پرونده‌ای در این بخش یافت نشد.
			</div>
		)
	}

	return (
		<div className="rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
			<div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
				<div>
					<h3 className="text-base font-bold text-[#0B132B]">
						آخرین پرونده‌های متقاضیان
					</h3>
					<p className="mt-0.5 text-xs text-gray-500">
						خلاصه ۱۰ پرونده اخیر ثبت‌شده در سامانه
					</p>
				</div>
				<Link
					href="/applications"
					className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#0B132B] hover:text-[#C59B27] transition"
				>
					<span>مشاهده همه پرونده‌ها</span>
					<ChevronLeft className="h-4 w-4" />
				</Link>
			</div>

			{/* Desktop Table View (>= md) */}
			<div className="hidden md:block overflow-x-auto">
				<table className="min-w-full divide-y divide-gray-100 text-sm">
					<thead className="bg-[#F8FAFC]">
						<tr>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								کد پیگیری
							</th>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								متقاضی
							</th>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								شماره تماس
							</th>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								طرح درخواستی
							</th>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								تاریخ ثبت
							</th>
							<th className="px-6 py-3.5 text-start font-semibold text-gray-500 text-xs">
								وضعیت
							</th>
							<th className="px-6 py-3.5 text-end font-semibold text-gray-500 text-xs">
								عملیات
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{applications.map((app) => {
							const st = statusMap[app.status] || {
								label: app.status,
								variant: 'default',
							}
							return (
								<tr
									key={app._id}
									className="hover:bg-gray-50/80 transition"
								>
									<td className="px-6 py-4 font-mono font-medium text-[#0B132B]">
										{app.trackingNumber}
									</td>
									<td className="px-6 py-4 font-semibold text-gray-900">
										{app.applicantName}
									</td>
									<td
										className="px-6 py-4 font-mono text-gray-600"
										dir="ltr"
									>
										{app.phone}
									</td>
									<td className="px-6 py-4 text-gray-600">
										{app.planTitle || 'سایر طرح‌ها'}
									</td>
									<td className="px-6 py-4 text-xs text-gray-500">
										{formatJalaliDate(app.createdAt)}
									</td>
									<td className="px-6 py-4">
										<Badge variant={st.variant}>
											{st.label}
										</Badge>
									</td>
									<td className="px-6 py-4 text-end">
										<Link
											href={`/applications/${app._id}`}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0B132B] hover:bg-gray-100 transition"
										>
											<span>بررسی</span>
											<ArrowUpRight className="h-4 w-4 ms-1" />
										</Link>
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 p-4 md:hidden">
				{applications.map((app) => {
					const st = statusMap[app.status] || {
						label: app.status,
						variant: 'default',
					}
					return (
						<div
							key={app._id}
							className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
						>
							<div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
								<div>
									<span className="font-bold text-sm text-[#0B132B]">
										{app.applicantName}
									</span>
									<p className="font-mono text-[11px] text-gray-400 mt-0.5">
										{app.trackingNumber}
									</p>
								</div>
								<Badge variant={st.variant}>{st.label}</Badge>
							</div>

							<div className="grid grid-cols-2 gap-2 py-3 text-xs">
								<div>
									<span className="text-gray-400">
										شماره تماس:
									</span>
									<p
										className="font-mono font-medium text-gray-700 mt-0.5"
										dir="ltr"
									>
										{app.phone}
									</p>
								</div>
								<div>
									<span className="text-gray-400">
										طرح تسهیلاتی:
									</span>
									<p className="font-medium text-gray-700 mt-0.5 truncate">
										{app.planTitle || 'عمومی'}
									</p>
								</div>
								<div className="col-span-2">
									<span className="text-gray-400">
										تاریخ ثبت:
									</span>
									<p className="font-medium text-gray-700 mt-0.5">
										{formatJalaliDate(app.createdAt)}
									</p>
								</div>
							</div>

							<div className="border-t border-gray-100 pt-2.5">
								<Link
									href={`/applications/${app._id}`}
									className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gray-50 px-3 py-2 text-xs font-bold text-[#0B132B] hover:bg-gray-100 transition"
								>
									<span>مشاهده و بررسی پرونده</span>
									<ArrowUpRight className="h-4 w-4 ms-1" />
								</Link>
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}

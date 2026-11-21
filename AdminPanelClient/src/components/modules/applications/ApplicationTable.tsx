'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { IApplication, ApplicationStatus } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { ApplicationStatusModal } from './ApplicationStatusModal'
import { formatJalaliDate, formatPrice } from '@/lib/utils'
import { ArrowUpRight, Edit3 } from 'lucide-react'

interface ApplicationTableProps {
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

export function ApplicationTable({ applications }: ApplicationTableProps) {
	const [selectedApp, setSelectedApp] = useState<IApplication | null>(null)
	const [statusModalOpen, setStatusModalOpen] = useState(false)

	const openStatusModal = (app: IApplication) => {
		setSelectedApp(app)
		setStatusModalOpen(true)
	}

	if (applications.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ پرونده‌ای با شرایط انتخابی یافت نشد.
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
								کد رهگیری
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								متقاضی
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								کد ملی
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								شماره همراه
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								طرح درخواستی
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ ثبت
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								وضعیت
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								اقدام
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
									className="hover:bg-gray-50/70 transition"
								>
									<td className="px-5 py-4 font-mono font-bold text-xs text-[#0B132B]">
										{app.trackingNumber}
									</td>
									<td className="px-5 py-4 font-semibold text-gray-900 text-xs">
										{app.applicantName}
									</td>
									<td
										className="px-5 py-4 font-mono text-xs text-gray-500"
										dir="ltr"
									>
										{app.nationalId || '-'}
									</td>
									<td
										className="px-5 py-4 font-mono text-xs text-gray-600"
										dir="ltr"
									>
										{app.phone}
									</td>
									<td className="px-5 py-4 text-xs text-gray-600">
										{app.planTitle ||
											(typeof app.planId === 'object' &&
												app.planId?.title) ||
											'ثبت‌نام عمومی تسهیلات'}
									</td>
									<td className="px-5 py-4 text-xs text-gray-400">
										{formatJalaliDate(app.createdAt)}
									</td>
									<td className="px-5 py-4">
										<Badge variant={st.variant}>
											{st.label}
										</Badge>
									</td>
									<td className="px-5 py-4 text-end">
										<div className="flex items-center justify-end gap-1">
											<button
												type="button"
												onClick={() =>
													openStatusModal(app)
												}
												className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B] transition"
												title="تغییر وضعیت"
												aria-label="تغییر وضعیت پرونده"
											>
												<Edit3 className="h-4 w-4" />
											</button>
											<Link
												href={`/applications/${app._id}`}
												className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-[#0B132B] transition"
												title="پرونده کامل"
												aria-label="مشاهده پرونده کامل"
											>
												<ArrowUpRight className="h-4 w-4" />
											</Link>
										</div>
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{applications.map((app) => {
					const st = statusMap[app.status] || {
						label: app.status,
						variant: 'default',
					}
					return (
						<div
							key={app._id}
							className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
						>
							<div className="flex items-center justify-between border-b border-gray-100 pb-3">
								<div>
									<h4 className="font-bold text-sm text-[#0B132B]">
										{app.applicantName}
									</h4>
									<p className="font-mono text-xs text-gray-400 mt-0.5">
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
										کد ملی:
									</span>
									<p
										className="font-mono font-medium text-gray-700 mt-0.5"
										dir="ltr"
									>
										{app.nationalId || '-'}
									</p>
								</div>
								<div>
									<span className="text-gray-400">
										طرح تسهیلاتی:
									</span>
									<p className="font-medium text-gray-700 mt-0.5 truncate">
										{app.planTitle ||
											(typeof app.planId === 'object' &&
												app.planId?.title) ||
											'ثبت‌نام عمومی تسهیلات'}
									</p>
								</div>
								<div>
									<span className="text-gray-400">
										تاریخ ثبت:
									</span>
									<p className="font-medium text-gray-700 mt-0.5">
										{formatJalaliDate(app.createdAt)}
									</p>
								</div>
							</div>

							<div className="flex items-center gap-2 border-t border-gray-100 pt-3">
								<button
									type="button"
									onClick={() => openStatusModal(app)}
									className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
								>
									<Edit3 className="h-4 w-4" />
									<span>تغییر وضعیت</span>
								</button>
								<Link
									href={`/applications/${app._id}`}
									className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0B132B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B132B]/90 transition"
								>
									<span>مشاهده پرونده</span>
									<ArrowUpRight className="h-4 w-4" />
								</Link>
							</div>
						</div>
					)
				})}
			</div>

			{/* Status Update Modal */}
			<ApplicationStatusModal
				application={selectedApp}
				isOpen={statusModalOpen}
				onClose={() => setStatusModalOpen(false)}
			/>
		</>
	)
}

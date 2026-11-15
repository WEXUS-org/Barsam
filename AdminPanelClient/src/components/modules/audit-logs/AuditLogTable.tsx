'use client'

import React from 'react'
import { IAuditLog } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { formatJalaliDateTime } from '@/lib/utils'

interface AuditLogTableProps {
	logs: IAuditLog[]
}

const actionLabels: Record<
	string,
	{
		label: string
		variant: 'info' | 'warning' | 'success' | 'danger' | 'default'
	}
> = {
	PASSWORD_CHANGED: { label: 'تغییر کلمه عبور', variant: 'warning' },
	USER_BANNED: { label: 'مسدودسازی کاربر', variant: 'danger' },
	USER_DEACTIVATED: { label: 'غیرفعال‌سازی کاربر', variant: 'danger' },
	'2FA_ENABLED': { label: 'فعال‌سازی ۲FA', variant: 'success' },
	'2FA_DISABLED': { label: 'غیرفعال‌سازی ۲FA', variant: 'warning' },
	PLAN_CREATED: { label: 'ایجاد طرح جدید', variant: 'success' },
	PLAN_UPDATED: { label: 'ویرایش طرح', variant: 'info' },
	PLAN_DELETED: { label: 'حذف طرح', variant: 'danger' },
	APPLICATION_SUBMITTED: { label: 'ثبت پرونده متقاضی', variant: 'info' },
	APPLICATION_STATUS_UPDATED: {
		label: 'تغییر وضعیت متقاضی',
		variant: 'warning',
	},
	ARTICLE_CREATED: { label: 'انتشار مقاله', variant: 'success' },
	ARTICLE_UPDATED: { label: 'ویرایش مقاله', variant: 'info' },
	ARTICLE_DELETED: { label: 'حذف مقاله', variant: 'danger' },
	ANNOUNCEMENT_CREATED: { label: 'ثبت اطلاعیه', variant: 'success' },
	ANNOUNCEMENT_UPDATED: { label: 'ویرایش اطلاعیه', variant: 'info' },
	ANNOUNCEMENT_DELETED: { label: 'حذف اطلاعیه', variant: 'danger' },
	CONTACT_STATUS_UPDATED: { label: 'رسیدگی به پیام تماس', variant: 'info' },
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
	if (logs.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ لاگ فعالیتی ثبت نشده است.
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
								نوع عملیات
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								کاربر مجری
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								آدرس IP
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								مرورگر / سامانه
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ و ساعت (شمسی)
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{logs.map((log) => {
							const act = actionLabels[log.action] || {
								label: log.action,
								variant: 'default',
							}
							const userName =
								typeof log.userId === 'object' &&
								log.userId !== null
									? log.userId.name || log.userId.phone
									: String(log.userId)

							return (
								<tr
									key={log._id}
									className="hover:bg-gray-50/70 transition"
								>
									<td className="px-5 py-4">
										<Badge variant={act.variant}>
											{act.label}
										</Badge>
									</td>
									<td className="px-5 py-4 font-semibold text-gray-900 text-xs">
										{userName}
									</td>
									<td
										className="px-5 py-4 font-mono text-xs text-gray-600"
										dir="ltr"
									>
										{log.ip}
									</td>
									<td
										className="px-5 py-4 text-xs text-gray-400 max-w-xs truncate"
										dir="ltr"
									>
										{log.userAgent}
									</td>
									<td className="px-5 py-4 text-xs text-gray-600">
										{formatJalaliDateTime(log.createdAt)}
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{logs.map((log) => {
					const act = actionLabels[log.action] || {
						label: log.action,
						variant: 'default',
					}
					const userName =
						typeof log.userId === 'object' && log.userId !== null
							? log.userId.name || log.userId.phone
							: String(log.userId)

					return (
						<div
							key={log._id}
							className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-2.5"
						>
							<div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
								<Badge variant={act.variant}>{act.label}</Badge>
								<span
									className="text-[11px] text-gray-400 font-mono"
									dir="ltr"
								>
									{log.ip}
								</span>
							</div>

							<div className="grid grid-cols-2 gap-2 text-xs">
								<div>
									<span className="text-gray-400">
										کاربر مجری:
									</span>
									<p className="font-semibold text-gray-800 mt-0.5">
										{userName}
									</p>
								</div>
								<div>
									<span className="text-gray-400">
										تاریخ و زمان:
									</span>
									<p className="font-medium text-gray-700 mt-0.5">
										{formatJalaliDateTime(log.createdAt)}
									</p>
								</div>
								<div className="col-span-2">
									<span className="text-gray-400">
										مرورگر:
									</span>
									<p
										className="font-mono text-[11px] text-gray-500 mt-0.5 truncate"
										dir="ltr"
									>
										{log.userAgent}
									</p>
								</div>
							</div>
						</div>
					)
				})}
			</div>
		</>
	)
}

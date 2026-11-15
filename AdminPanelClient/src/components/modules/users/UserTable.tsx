'use client'

import React, { useState } from 'react'
import { IUser, UserStatus, UserRole } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { UserStatusModal } from './UserStatusModal'
import { formatJalaliDate } from '@/lib/utils'
import { UserCheck, Edit2 } from 'lucide-react'

interface UserTableProps {
	users: IUser[]
}

const roleMap: Record<
	UserRole,
	{ label: string; variant: 'info' | 'warning' | 'success' | 'default' }
> = {
	ADMIN: { label: 'مدیر ارشد', variant: 'warning' },
	OPERATOR: { label: 'اپراتور / کارشناس', variant: 'info' },
	CUSTOMER: { label: 'مشتری', variant: 'default' },
	APPLICANT: { label: 'متقاضی', variant: 'default' },
}

const statusMap: Record<
	UserStatus,
	{ label: string; variant: 'success' | 'danger' | 'default' }
> = {
	ACTIVE: { label: 'فعال', variant: 'success' },
	BANNED: { label: 'مسدود', variant: 'danger' },
	DEACTIVATED: { label: 'غیرفعال', variant: 'default' },
}

export function UserTable({ users }: UserTableProps) {
	const [selectedUser, setSelectedUser] = useState<IUser | null>(null)
	const [statusModalOpen, setStatusModalOpen] = useState(false)

	const openModal = (user: IUser) => {
		setSelectedUser(user)
		setStatusModalOpen(true)
	}

	if (users.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ کاربری یافت نشد.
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
								نام کاربر
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								شماره تلفن
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								نقش
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								۲FA
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ عضویت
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
						{users.map((user) => {
							const role = roleMap[user.role] || {
								label: user.role,
								variant: 'default',
							}
							const st = statusMap[user.status] || {
								label: user.status,
								variant: 'default',
							}

							return (
								<tr
									key={user._id}
									className="hover:bg-gray-50/70 transition"
								>
									<td className="px-5 py-4 font-bold text-gray-900 text-xs">
										{user.name || 'بدون نام'}
									</td>
									<td
										className="px-5 py-4 font-mono text-xs text-gray-600"
										dir="ltr"
									>
										{user.phone}
									</td>
									<td className="px-5 py-4">
										<Badge variant={role.variant}>
											{role.label}
										</Badge>
									</td>
									<td className="px-5 py-4 text-xs">
										{user.twoFactorEnabled ? (
											<span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
												<UserCheck className="h-3.5 w-3.5" />
												<span>فعال</span>
											</span>
										) : (
											<span className="text-gray-400">
												غیرفعال
											</span>
										)}
									</td>
									<td className="px-5 py-4 text-xs text-gray-400">
										{formatJalaliDate(user.createdAt)}
									</td>
									<td className="px-5 py-4">
										<Badge variant={st.variant}>
											{st.label}
										</Badge>
									</td>
									<td className="px-5 py-4 text-end">
										<button
											type="button"
											onClick={() => openModal(user)}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0B132B] hover:bg-gray-100 transition"
											aria-label="تغییر وضعیت کاربر"
										>
											<Edit2 className="h-4 w-4 ms-1" />
											<span>وضعیت</span>
										</button>
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{users.map((user) => {
					const role = roleMap[user.role] || {
						label: user.role,
						variant: 'default',
					}
					const st = statusMap[user.status] || {
						label: user.status,
						variant: 'default',
					}

					return (
						<div
							key={user._id}
							className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
						>
							<div className="flex items-center justify-between border-b border-gray-100 pb-3">
								<div>
									<h4 className="font-bold text-sm text-[#0B132B]">
										{user.name || 'کاربر برسام'}
									</h4>
									<p
										className="font-mono text-xs text-gray-400 mt-0.5"
										dir="ltr"
									>
										{user.phone}
									</p>
								</div>
								<Badge variant={st.variant}>{st.label}</Badge>
							</div>

							<div className="grid grid-cols-2 gap-2 py-3 text-xs">
								<div>
									<span className="text-gray-400">
										نقش کاربری:
									</span>
									<p className="font-semibold text-gray-800 mt-0.5">
										{role.label}
									</p>
								</div>
								<div>
									<span className="text-gray-400">
										ورود ۲ مرحله‌ای:
									</span>
									<p className="font-medium text-gray-700 mt-0.5">
										{user.twoFactorEnabled
											? 'فعال'
											: 'غیرفعال'}
									</p>
								</div>
								<div className="col-span-2">
									<span className="text-gray-400">
										تاریخ عضویت:
									</span>
									<p className="font-medium text-gray-700 mt-0.5">
										{formatJalaliDate(user.createdAt)}
									</p>
								</div>
							</div>

							<div className="border-t border-gray-100 pt-3 flex items-center justify-end">
								<button
									type="button"
									onClick={() => openModal(user)}
									className="w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gray-50 px-3 py-2 text-xs font-bold text-[#0B132B] hover:bg-gray-100 transition"
								>
									<Edit2 className="h-4 w-4" />
									<span>تغییر وضعیت کاربر</span>
								</button>
							</div>
						</div>
					)
				})}
			</div>

			<UserStatusModal
				user={selectedUser}
				isOpen={statusModalOpen}
				onClose={() => setStatusModalOpen(false)}
			/>
		</>
	)
}

'use client'

import React, { useState } from 'react'
import { ISession } from '@/types/domain'
import { revokeSessionAction } from '@/actions/auth.actions'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { formatJalaliDateTime } from '@/lib/utils'
import { toast } from 'sonner'
import { Monitor, Smartphone, Trash2 } from 'lucide-react'

interface SessionsListProps {
	sessions: ISession[]
}

export function SessionsList({ sessions: initialSessions }: SessionsListProps) {
	const [sessions, setSessions] = useState<ISession[]>(initialSessions)
	const [selectedSession, setSelectedSession] = useState<ISession | null>(
		null,
	)
	const [confirmOpen, setConfirmOpen] = useState(false)
	const [isRevoking, setIsRevoking] = useState(false)

	const handleRevoke = async () => {
		if (!selectedSession) return
		try {
			setIsRevoking(true)
			const res = await revokeSessionAction(selectedSession.id)
			if (res.success) {
				toast.warning('نشست دستگاه انتخابی با موفقیت ابطال و مسدود شد.')
				setSessions((prev) =>
					prev.filter((s) => s.id !== selectedSession.id),
				)
				setConfirmOpen(false)
			} else {
				toast.error(res.message || 'خطا در ابطال نشست.')
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsRevoking(false)
		}
	}

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
			<div className="border-b border-gray-100 pb-4 mb-5">
				<h3 className="text-sm font-bold text-[#0B132B]">
					دستگاه‌ها و نشست‌های فعال
				</h3>
				<p className="text-[11px] text-gray-500 mt-0.5">
					فهرست مرورگرها و دستگاه‌هایی که به این حساب وارد شده‌اند
				</p>
			</div>

			<div className="divide-y divide-gray-100">
				{sessions.map((session) => {
					const isMobile = /mobile|android|iphone|ipad/i.test(
						session.userAgent || '',
					)
					const Icon = isMobile ? Smartphone : Monitor

					return (
						<div
							key={session.id}
							className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
						>
							<div className="flex items-start gap-3">
								<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gray-50 text-[#0B132B]">
									<Icon className="h-5 w-5" />
								</div>
								<div>
									<div className="flex items-center gap-2">
										<p
											className="text-xs font-bold text-[#0B132B] truncate max-w-xs"
											dir="ltr"
										>
											{session.userAgent ||
												'مرورگر ناشناس'}
										</p>
										{session.isCurrent && (
											<span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
												این دستگاه (جاری)
											</span>
										)}
									</div>
									<div className="flex items-center gap-3 text-[11px] text-gray-400 mt-1">
										<span className="font-mono">
											IP: {session.ip}
										</span>
										<span>•</span>
										<span>
											آخرین فعالیت:{' '}
											{session.lastActivity
												? formatJalaliDateTime(
														new Date(
															session.lastActivity,
														),
													)
												: 'لحظاتی پیش'}
										</span>
									</div>
								</div>
							</div>

							{!session.isCurrent && (
								<button
									type="button"
									onClick={() => {
										setSelectedSession(session)
										setConfirmOpen(true)
									}}
									className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
								>
									<Trash2 className="h-4 w-4" />
									<span>خروج از راه دور</span>
								</button>
							)}
						</div>
					)
				})}
			</div>

			<ConfirmDialog
				isOpen={confirmOpen}
				onClose={() => setConfirmOpen(false)}
				onConfirm={handleRevoke}
				title="ابطال نشست از راه دور"
				message={`آیا از ابطال دسترسی دستگاه با IP «${selectedSession?.ip}» اطمینان دارید؟ ارتباط این دستگاه بلافاصله قطع خواهد شد.`}
				confirmText="بله، ابطال شود"
				cancelText="انصراف"
				variant="danger"
				isLoading={isRevoking}
			/>
		</div>
	)
}

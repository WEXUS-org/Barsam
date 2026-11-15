'use client'

import React, { useState } from 'react'
import { toggle2FaAction } from '@/actions/auth.actions'
import { toast } from 'sonner'
import { ShieldCheck, ShieldAlert } from 'lucide-react'

interface TwoFactorToggleProps {
	initialEnabled: boolean
}

export function TwoFactorToggle({ initialEnabled }: TwoFactorToggleProps) {
	const [enabled, setEnabled] = useState(initialEnabled)
	const [isToggling, setIsToggling] = useState(false)

	const handleToggle = async () => {
		try {
			setIsToggling(true)
			const res = await toggle2FaAction()
			if (res.success) {
				const nextState = !enabled
				setEnabled(nextState)
				if (nextState) {
					toast.success('ورود دومرحله‌ای با موفقیت فعال گردید.')
				} else {
					toast.warning(
						'ورود دومرحله‌ای غیرفعال شد. امنیت حساب شما کاهش یافت.',
					)
				}
			} else {
				toast.error(
					res.message || 'خطا در تغییر وضعیت ورود دومرحله‌ای.',
				)
			}
		} catch {
			toast.error('خطای ارتباط با سرور.')
		} finally {
			setIsToggling(false)
		}
	}

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div
						className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
							enabled
								? 'bg-emerald-50 text-emerald-600'
								: 'bg-gray-100 text-gray-500'
						}`}
					>
						{enabled ? (
							<ShieldCheck className="h-5 w-5" />
						) : (
							<ShieldAlert className="h-5 w-5" />
						)}
					</div>
					<div>
						<h3 className="text-sm font-bold text-[#0B132B]">
							تأیید هویت دومرحله‌ای (۲FA)
						</h3>
						<p className="mt-0.5 text-xs text-gray-500">
							ارسال کد یکبارمصرف پیامکی در هر بار ورود جهت جلوگیری
							از دسترسی‌های غیرمجاز
						</p>
					</div>
				</div>

				<button
					type="button"
					onClick={handleToggle}
					disabled={isToggling}
					className={`relative inline-flex min-h-[44px] min-w-[56px] items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B132B] focus:ring-offset-2 disabled:opacity-50 ${
						enabled ? 'bg-emerald-600' : 'bg-gray-300'
					}`}
					role="switch"
					aria-checked={enabled}
					aria-label="تغییر وضعیت ورود ۲ مرحله‌ای"
				>
					<span
						className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
							enabled ? '-translate-x-7' : '-translate-x-1'
						}`}
					/>
				</button>
			</div>
		</div>
	)
}

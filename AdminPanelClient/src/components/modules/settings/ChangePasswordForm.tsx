'use client'

import React, { useActionState, useEffect } from 'react'
import { changePasswordAction } from '@/actions/auth.actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { KeyRound } from 'lucide-react'

export function ChangePasswordForm() {
	const [state, formAction, isPending] = useActionState(
		changePasswordAction,
		null,
	)

	const initialFormState = {
		oldPassword: '',
		newPassword: '',
		confirmPassword: '',
		revokeAll: true,
	}
	const [formData, setFormData] = React.useState(initialFormState)

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
		>,
	) => {
		const { name, value, type } = e.target
		if (type === 'checkbox') {
			setFormData((prev) => ({
				...prev,
				[name]: (e.target as HTMLInputElement).checked,
			}))
		} else {
			setFormData((prev) => ({
				...prev,
				[name]: value,
			}))
		}
	}

	useEffect(() => {
		if (state?.message) {
			if (state.success) {
				toast.success('کلمه عبور شما با موفقیت تغییر یافت.')
				setFormData(initialFormState)
			} else {
				toast.error(state.message)
			}
		}
	}, [state])

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
			<div className="flex items-center gap-2.5 border-b border-gray-100 pb-4 mb-5">
				<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-[#0B132B]">
					<KeyRound className="h-5 w-5" />
				</div>
				<div>
					<h3 className="text-sm font-bold text-[#0B132B]">
						تغییر کلمه عبور
					</h3>
					<p className="text-[11px] text-gray-500">
						جهت ارتقای امنیت، کلمه عبور جدید باید حداقل ۸ کاراکتر
						باشد
					</p>
				</div>
			</div>

			<form noValidate action={formAction} className="space-y-4 max-w-xl">
				<div>
					<label className="mb-1.5 block text-xs font-semibold text-gray-700">
						کلمه عبور فعلی
					</label>
					<Input
						name="oldPassword"
						type="password"
						value={formData.oldPassword}
						onChange={handleChange}
						placeholder="••••••••"
						hasError={!!state?.errors?.oldPassword}
						required
					/>
				</div>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							کلمه عبور جدید
						</label>
						<Input
							name="newPassword"
							type="password"
							value={formData.newPassword}
							onChange={handleChange}
							placeholder="••••••••"
							hasError={!!state?.errors?.newPassword}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							تکرار کلمه عبور جدید
						</label>
						<Input
							name="confirmPassword"
							type="password"
							value={formData.confirmPassword}
							onChange={handleChange}
							placeholder="••••••••"
							hasError={!!state?.errors?.confirmPassword}
							required
						/>
					</div>
				</div>

				<div className="pt-2">
					<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
						<input
							type="checkbox"
							name="revokeAll"
							value="true"
							checked={formData.revokeAll}
							onChange={handleChange}
							className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
						/>
						<span>
							خروج از سایر نشست‌ها و دستگاه‌های متصل پس از تغییر
							رمز
						</span>
					</label>
				</div>

				<div className="pt-3">
					<Button
						type="submit"
						variant="primary"
						isLoading={isPending}
					>
						به‌روزرسانی کلمه عبور
					</Button>
				</div>
			</form>
		</div>
	)
}

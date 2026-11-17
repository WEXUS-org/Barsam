'use client'

import React, { useState, useActionState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { createOperatorAction } from '@/actions/user.actions'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'

export function CreateOperatorModal() {
	const [isOpen, setIsOpen] = useState(false)
	const [state, formAction, isPending] = useActionState(
		createOperatorAction,
		null,
	)

	const initialFormState = {
		name: '',
		phone: '',
		email: '',
		password: '',
		status: 'ACTIVE',
		twoFactorEnabled: false,
	}
	const [formData, setFormData] = useState(initialFormState)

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
				toast.success(state.message)
				setFormData(initialFormState)
				setIsOpen(false)
			} else {
				toast.error(state.message)
			}
		}
	}, [state])

	return (
		<>
			<Button
				variant="primary"
				size="sm"
				onClick={() => setIsOpen(true)}
				className="gap-2"
			>
				<Plus className="h-4 w-4" />
				<span>افزودن اپراتور جدید</span>
			</Button>

			<Modal
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
				title="تعریف اپراتور جدید سامانه"
				description="ایجاد حساب کاربری با دسترسی کارشناسی و اداری"
				maxWidth="md"
			>
				<form noValidate action={formAction} className="space-y-4">
					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							نام و نام خانوادگی
						</label>
						<Input
							name="name"
							value={formData.name}
							onChange={handleChange}
							placeholder="مثال: علی احمدی"
							hasError={!!state?.errors?.name}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							شماره تلفن همراه (نام کاربری)
						</label>
						<Input
							name="phone"
							type="tel"
							dir="ltr"
							value={formData.phone}
							onChange={handleChange}
							placeholder="09120000000"
							hasError={!!state?.errors?.phone}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							آدرس ایمیل (اختیاری)
						</label>
						<Input
							name="email"
							type="email"
							dir="ltr"
							value={formData.email}
							onChange={handleChange}
							placeholder="operator@barsam.ir"
							hasError={!!state?.errors?.email}
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							کلمه عبور اولیه (حداقل ۸ کاراکتر)
						</label>
						<Input
							name="password"
							type="password"
							value={formData.password}
							onChange={handleChange}
							placeholder="••••••••"
							hasError={!!state?.errors?.password}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							وضعیت حساب
						</label>
						<Select
							name="status"
							value={formData.status}
							onChange={handleChange}
						>
							<option value="ACTIVE">فعال</option>
							<option value="DEACTIVATED">غیرفعال موقت</option>
						</Select>
					</div>

					<div className="flex items-center gap-2 pt-2">
						<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
							<input
								type="checkbox"
								name="twoFactorEnabled"
								value="true"
								checked={formData.twoFactorEnabled}
								onChange={handleChange}
								className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
							/>
							<span>
								الزام به فعال‌سازی ورود دومرحله‌ای (2FA)
							</span>
						</label>
					</div>

					<div className="flex items-center justify-end gap-2 sticky bottom-0 z-10 bg-white/95 backdrop-blur-sm -mx-6 px-6 pb-2 pt-3 border-t border-gray-100">
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={() => setIsOpen(false)}
							disabled={isPending}
						>
							انصراف
						</Button>
						<Button
							type="submit"
							variant="primary"
							size="sm"
							isLoading={isPending}
						>
							ایجاد اپراتور
						</Button>
					</div>
				</form>
			</Modal>
		</>
	)
}

'use client'

import React, { useState, useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'motion/react'
import { toast } from 'sonner'
import { loginPasswordAction, verify2FaAction } from '@/actions/auth.actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ShieldCheck, Lock, Phone } from 'lucide-react'

export function LoginForm() {
	const router = useRouter()
	const [requires2fa, setRequires2fa] = useState(false)
	const [preAuthToken, setPreAuthToken] = useState('')
	const [phone, setPhone] = useState('')
	const [password, setPassword] = useState('')
	const [code, setCode] = useState('')

	// Password Login Action State
	const [loginState, loginAction, isLoginPending] = useActionState(
		loginPasswordAction,
		null,
	)

	// 2FA Verification Action State
	const [verifyState, verifyAction, isVerifyPending] = useActionState(
		verify2FaAction,
		null,
	)

	useEffect(() => {
		if (loginState?.message) {
			if (loginState.success) {
				if (
					loginState.data?.requires2fa &&
					loginState.data?.preAuthToken
				) {
					setRequires2fa(true)
					setPreAuthToken(loginState.data.preAuthToken)
					toast.info('کد تایید دومرحله‌ای به شماره شما ارسال گردید.')
				} else {
					toast.success('ورود به سامانه با موفقیت انجام شد.')
					router.push('/')
					router.refresh()
				}
			} else {
				toast.error(loginState.message)
			}
		}
	}, [loginState, router])

	useEffect(() => {
		if (verifyState?.message) {
			if (verifyState.success) {
				toast.success('احراز هویت دومرحله‌ای با موفقیت انجام شد.')
				router.push('/')
				router.refresh()
			} else {
				toast.error(verifyState.message)
			}
		}
	}, [verifyState, router])

	return (
		<motion.div
			layout
			className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-gray-200/50 border border-gray-100"
		>
			<div className="mb-8 text-center">
				<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl overflow-hidden shadow-md border border-gray-100 bg-white">
					<img
						src="/logo.jpg"
						alt="لوگوی برسام بازرگان"
						className="h-full w-full object-cover"
					/>
				</div>
				<h1 className="text-xl font-bold text-[#0B132B]">
					کنسول مدیریت برسام
				</h1>
				<p className="mt-1.5 text-xs text-gray-500">
					{requires2fa
						? 'کد تایید ۵ رقمی پیامک شده را وارد فرمایید'
						: 'جهت ورود به پنل، اطلاعات کاربری خود را وارد نمایید'}
				</p>
			</div>

			<AnimatePresence mode="popLayout">
				{!requires2fa ? (
					<motion.form
						key="password-step"
						initial={{ opacity: 0, x: -10 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: 10 }}
						transition={{ duration: 0.2 }}
						noValidate
						action={loginAction}
						className="space-y-4"
					>
						<div>
							<label className="mb-1.5 block text-xs font-semibold text-gray-700">
								شماره موبایل
							</label>
							<div className="relative">
								<Input
									name="phone"
									type="tel"
									value={phone}
									onChange={(e) => setPhone(e.target.value)}
									dir="ltr"
									placeholder="09120000000"
									hasError={!!loginState?.errors?.phone}
									required
									autoComplete="tel"
									className="text-start pe-10"
								/>
								<Phone className="pointer-events-none absolute end-3 top-3.5 h-4 w-4 text-gray-400" />
							</div>
						</div>

						<div>
							<label className="mb-1.5 block text-xs font-semibold text-gray-700">
								کلمه عبور
							</label>
							<div className="relative">
								<Input
									name="password"
									type="password"
									value={password}
									onChange={(e) =>
										setPassword(e.target.value)
									}
									placeholder="••••••••"
									hasError={!!loginState?.errors?.password}
									required
									autoComplete="current-password"
									className="pe-10"
								/>
								<Lock className="pointer-events-none absolute end-3 top-3.5 h-4 w-4 text-gray-400" />
							</div>
						</div>

						<Button
							type="submit"
							variant="primary"
							isLoading={isLoginPending}
							className="w-full mt-2"
						>
							ورود به سامانه
						</Button>
					</motion.form>
				) : (
					<motion.form
						key="2fa-step"
						initial={{ opacity: 0, x: 10 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: -10 }}
						transition={{ duration: 0.2 }}
						noValidate
						action={verifyAction}
						className="space-y-4"
					>
						<input
							type="hidden"
							name="preAuthToken"
							value={preAuthToken}
						/>

						<div>
							<label className="mb-1.5 block text-xs font-semibold text-gray-700">
								کد تایید پیامکی (۵ رقم)
							</label>
							<Input
								name="code"
								type="text"
								inputMode="numeric"
								maxLength={5}
								dir="ltr"
								value={code}
								onChange={(e) => setCode(e.target.value)}
								placeholder="12345"
								hasError={!!verifyState?.errors?.code}
								required
								autoFocus
								className="text-center tracking-widest text-lg font-bold"
							/>
						</div>

						<div className="flex flex-col gap-2 pt-2">
							<Button
								type="submit"
								variant="primary"
								isLoading={isVerifyPending}
								className="w-full"
							>
								تایید و ورود به داشبورد
							</Button>

							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => setRequires2fa(false)}
								disabled={isVerifyPending}
								className="w-full text-xs text-gray-500"
							>
								بازگشت به مرحله قبل
							</Button>
						</div>
					</motion.form>
				)}
			</AnimatePresence>
		</motion.div>
	)
}

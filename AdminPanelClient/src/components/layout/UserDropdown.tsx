'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogOut, ShieldCheck, KeyRound } from 'lucide-react'
import { logoutAction } from '@/actions/auth.actions'
import { toast } from 'sonner'
import { IUser } from '@/types/domain'

interface UserDropdownProps {
	user?: IUser | null
}

export function UserDropdown({ user }: UserDropdownProps) {
	const [isOpen, setIsOpen] = useState(false)
	const dropdownRef = useRef<HTMLDivElement>(null)
	const router = useRouter()

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				setIsOpen(false)
			}
		}
		document.addEventListener('mousedown', handleClickOutside)
		return () =>
			document.removeEventListener('mousedown', handleClickOutside)
	}, [])

	const handleLogout = async () => {
		try {
			await logoutAction()
			toast.success('با موفقیت از سیستم خارج شدید.')
			router.push('/login')
			router.refresh()
		} catch {
			toast.error('خطا در برقراری ارتباط جهت خروج.')
		}
	}

	return (
		<div className="relative" ref={dropdownRef}>
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100 min-h-[44px] min-w-[44px]"
				aria-expanded={isOpen}
				aria-haspopup="true"
			>
				<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B132B] text-xs font-bold text-white shadow-sm">
					{user?.name ? user.name.slice(0, 1) : 'م'}
				</div>
				<div className="hidden text-start sm:block">
					<p className="text-xs font-bold text-[#0B132B]">
						{user?.name || 'مدیر سیستم'}
					</p>
					<p className="text-[10px] text-gray-500">
						{user?.role === 'ADMIN' ? 'مدیر ارشد' : 'کارشناس'}
					</p>
				</div>
			</button>

			{isOpen && (
				<div className="absolute end-0 mt-2 w-56 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl z-50">
					<div className="px-3 py-2 border-b border-gray-100 mb-1">
						<p className="text-xs font-bold text-[#0B132B]">
							{user?.name || 'مدیر سیستم'}
						</p>
						<p
							className="text-[11px] text-gray-500 truncate"
							dir="ltr"
						>
							{user?.phone || ''}
						</p>
					</div>

					<Link
						href="/settings"
						onClick={() => setIsOpen(false)}
						className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-gray-700 hover:bg-gray-50 transition min-h-[44px]"
					>
						<KeyRound className="h-4 w-4 text-gray-400" />
						<span>تغییر کلمه عبور</span>
					</Link>

					<Link
						href="/settings"
						onClick={() => setIsOpen(false)}
						className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-gray-700 hover:bg-gray-50 transition min-h-[44px]"
					>
						<ShieldCheck className="h-4 w-4 text-gray-400" />
						<span>نشست‌ها و امنیت ۲ مرحله‌ای</span>
					</Link>

					<div className="border-t border-gray-100 my-1" />

					<button
						type="button"
						onClick={handleLogout}
						className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-red-600 hover:bg-red-50 transition min-h-[44px]"
					>
						<LogOut className="h-4 w-4" />
						<span>خروج از حساب</span>
					</button>
				</div>
			)}
		</div>
	)
}

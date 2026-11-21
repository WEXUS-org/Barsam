'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
	LayoutDashboard,
	FileSpreadsheet,
	BadgePercent,
	BookOpen,
	Bell,
	Mail,
	Users,
	ShieldAlert,
	Settings,
	X,
	SlidersHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
	isOpen?: boolean
	onClose?: () => void
}

const navItems = [
	{ label: 'داشبورد', href: '/', icon: LayoutDashboard },
	{ label: 'متقاضیان تسهیلات', href: '/applications', icon: FileSpreadsheet },
	{ label: 'طرح‌های تسهیلاتی', href: '/plans', icon: BadgePercent },
	{ label: 'مقالات و وبلاگ', href: '/articles', icon: BookOpen },
	{ label: 'اطلاعیه‌های رسمی', href: '/announcements', icon: Bell },
	{ label: 'بنرهای صفحه اصلی', href: '/banners', icon: SlidersHorizontal },
	{ label: 'پیام‌های تماس', href: '/contacts', icon: Mail },
	{ label: 'کاربران و اپراتورها', href: '/users', icon: Users },
	{ label: 'لاگ‌های امنیتی', href: '/audit-logs', icon: ShieldAlert },
	{ label: 'تنظیمات حساب', href: '/settings', icon: Settings },
]

export function Sidebar({ isOpen, onClose }: SidebarProps) {
	const pathname = usePathname()
	const onCloseRef = useRef(onClose)

	useEffect(() => {
		onCloseRef.current = onClose
	}, [onClose])

	useEffect(() => {
		if (!isOpen) return

		document.body.style.overflow = 'hidden'

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onCloseRef.current?.()
			}
		}

		const mediaQuery = window.matchMedia('(min-width: 1024px)')
		const handleMediaChange = (e: MediaQueryListEvent) => {
			if (e.matches) {
				onCloseRef.current?.()
			}
		}

		if (mediaQuery.matches) {
			onCloseRef.current?.()
			return
		}

		window.addEventListener('keydown', handleKeyDown)
		mediaQuery.addEventListener('change', handleMediaChange)

		return () => {
			document.body.style.overflow = 'unset'
			window.removeEventListener('keydown', handleKeyDown)
			mediaQuery.removeEventListener('change', handleMediaChange)
		}
	}, [isOpen])

	const sidebarContent = (
		<div className="flex h-full flex-col justify-between bg-white px-4 py-6 border-e border-gray-100">
			<div>
				{/* Brand Logo & Title */}
				<div className="flex items-center justify-between px-2 pb-6 border-b border-gray-100">
					<Link
						href="/"
						className="flex items-center gap-3"
						onClick={onClose}
					>
						<img
							src="/logo.jpg"
							alt="لوگوی برسام بازرگان"
							className="h-10 w-10 rounded-xl object-cover shadow-xs border border-gray-100"
						/>
						<div>
							<h1 className="text-sm font-bold text-[#0B132B]">
								برسام بازرگان
							</h1>
							<p className="text-[11px] text-gray-500">
								کنسول مدیریت اداری
							</p>
						</div>
					</Link>
					{onClose && (
						<button
							type="button"
							onClick={onClose}
							className="lg:hidden flex h-9 w-9 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
							aria-label="بستن منو"
						>
							<X className="h-5 w-5" />
						</button>
					)}
				</div>

				{/* Navigation Links */}
				<nav className="mt-6 space-y-1">
					{navItems.map((item) => {
						const Icon = item.icon
						const isActive =
							item.href === '/'
								? pathname === '/'
								: pathname === item.href ||
									pathname.startsWith(`${item.href}/`)

						return (
							<Link
								key={item.href}
								href={item.href}
								onClick={onClose}
								className={cn(
									'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition min-h-[44px]',
									isActive
										? 'bg-[#0B132B] text-white shadow-sm'
										: 'text-gray-600 hover:bg-gray-50 hover:text-[#0B132B]',
								)}
							>
								<Icon
									className={cn(
										'h-5 w-5 shrink-0',
										isActive
											? 'text-white'
											: 'text-gray-400',
									)}
								/>
								<span>{item.label}</span>
							</Link>
						)
					})}
				</nav>
			</div>

			{/* Bottom System Info */}
			<div className="rounded-xl bg-[#F4F5F7] p-3 text-center">
				<p className="text-[11px] font-medium text-gray-500">
					نسخه ۱.۰.۰
				</p>
				<p className="text-[10px] text-gray-400 mt-0.5">
					امنیت و ایزولاسیون فعال
				</p>
			</div>
		</div>
	)

	return (
		<>
			{/* Desktop Permanent Sidebar */}
			<aside className="hidden lg:block fixed inset-y-0 start-0 z-30 w-64">
				{sidebarContent}
			</aside>

			{/* Mobile Drawer */}
			{isOpen && (
				<div className="fixed inset-0 z-50 lg:hidden">
					<div
						className="fixed inset-0 bg-black/50 backdrop-blur-sm"
						onClick={onClose}
						aria-hidden="true"
					/>
					<div className="fixed inset-y-0 start-0 z-50 w-screen max-w-full sm:w-72 sm:max-w-xs shadow-2xl">
						{sidebarContent}
					</div>
				</div>
			)}
		</>
	)
}

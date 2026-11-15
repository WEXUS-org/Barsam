'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Landmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'motion/react'

export function Navbar() {
	const [isOpen, setIsOpen] = React.useState(false)
	const pathname = usePathname()

	const navLinks = [
		{ href: '/', label: 'صفحه اصلی' },
		{ href: '/plans', label: 'طرح‌های تسهیلاتی' },
		// Temporarily commented out tracking link per user request
		// { href: '/tracking', label: 'پیگیری پرونده' },
		{ href: '/articles', label: 'مقالات و آموزش‌ها' },
		{ href: '/announcements', label: 'اطلاعیه‌ها' },
		{ href: '/about', label: 'درباره ما' },
		{ href: '/contact', label: 'تماس با ما' },
	]

	// Triple-dismissal guarantee for mobile drawer
	React.useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setIsOpen(false)
		}
		if (isOpen) {
			document.body.style.overflow = 'hidden'
			window.addEventListener('keydown', handleKeyDown)
		}
		return () => {
			document.body.style.overflow = 'unset'
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen])

	return (
		<header className="fixed top-0 start-0 end-0 z-40 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/40">
			<div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
				{/* Brand Logo & Name */}
				<Link href="/" className="flex items-center gap-3 select-none">
					<div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm">
						<Landmark className="w-5 h-5 text-secondary" />
					</div>
					<div className="flex flex-col">
						<span className="font-extrabold text-base sm:text-lg text-primary tracking-tight">
							برسام بازرگان ایرانیان
						</span>
						<span className="text-xs text-text-muted hidden sm:inline-block">
							تسهیلات مالی و لیزینگ خودرو
						</span>
					</div>
				</Link>

				{/* Desktop Navigation Links */}
				<nav className="hidden lg:flex items-center gap-6">
					{navLinks.map((link) => {
						const isActive = pathname === link.href
						return (
							<Link
								key={link.href}
								href={link.href}
								className={`text-sm font-medium transition-colors py-2 ${
									isActive
										? 'text-primary font-bold border-b-2 border-secondary'
										: 'text-on-surface-variant hover:text-primary'
								}`}
							>
								{link.label}
							</Link>
						)
					})}
				</nav>

				{/* Actions: Direct CTA Pill Button & Mobile Hamburger */}
				<div className="flex items-center gap-3">
					<Link href="/#apply" className="hidden sm:inline-flex">
						<Button size="md" variant="primary">
							ثبت درخواست تسهیلات
						</Button>
					</Link>

					<button
						onClick={() => setIsOpen(!isOpen)}
						className="min-h-[44px] min-w-[44px] rounded-full flex lg:hidden items-center justify-center text-primary hover:bg-surface-container transition-colors"
						aria-label={isOpen ? 'بستن منو' : 'باز کردن منو'}
					>
						{isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
					</button>
				</div>
			</div>

			{/* Full-Screen Mobile Drawer */}
			<AnimatePresence>
				{isOpen && (
					<>
						{/* Backdrop */}
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							onClick={() => setIsOpen(false)}
							className="fixed inset-0 top-20 bg-primary/40 backdrop-blur-sm lg:hidden z-30"
						/>

						{/* Drawer Content */}
						<motion.div
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: 'auto' }}
							exit={{ opacity: 0, height: 0 }}
							className="lg:hidden fixed top-20 start-0 end-0 bg-surface border-b border-outline-variant/60 overflow-hidden shadow-xl z-40"
						>
							<div className="p-6 space-y-4 max-h-[calc(100vh-80px)] overflow-y-auto">
								{navLinks.map((link) => (
									<Link
										key={link.href}
										href={link.href}
										onClick={() => setIsOpen(false)}
										className={`flex items-center justify-between min-h-[44px] text-base font-medium border-b border-outline-variant/30 py-2 ${
											pathname === link.href
												? 'text-secondary font-bold'
												: 'text-primary'
										}`}
									>
										<span>{link.label}</span>
									</Link>
								))}
								<div className="pt-2">
									<Link
										href="/#apply"
										onClick={() => setIsOpen(false)}
										className="w-full"
									>
										<Button className="w-full" size="lg" variant="primary">
											ثبت درخواست تسهیلات
										</Button>
									</Link>
								</div>
							</div>
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</header>
	)
}

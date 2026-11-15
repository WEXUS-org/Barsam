'use client'

import React from 'react'
import { Menu } from 'lucide-react'
import { UserDropdown } from './UserDropdown'
import { formatJalaliDate } from '@/lib/utils'
import { IUser } from '@/types/domain'

interface HeaderProps {
	onOpenMobileSidebar: () => void
	user?: IUser | null
}

export function Header({ onOpenMobileSidebar, user }: HeaderProps) {
	const todayJalali = formatJalaliDate(new Date())

	return (
		<header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-100 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
			<div className="flex items-center gap-3">
				<button
					type="button"
					onClick={onOpenMobileSidebar}
					className="lg:hidden flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
					aria-label="باز کردن منو"
				>
					<Menu className="h-5 w-5" />
				</button>
				<div className="hidden sm:block">
					<p className="text-xs text-gray-400">
						امروز: {todayJalali}
					</p>
				</div>
			</div>

			<div className="flex items-center gap-3">
				<UserDropdown user={user} />
			</div>
		</header>
	)
}

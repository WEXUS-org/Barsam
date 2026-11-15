'use client'

import React, { useState, useCallback } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { IUser } from '@/types/domain'

interface DashboardShellProps {
	children: React.ReactNode
	user?: IUser | null
}

export function DashboardShell({ children, user }: DashboardShellProps) {
	const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
	const closeMobileSidebar = useCallback(
		() => setMobileSidebarOpen(false),
		[],
	)
	const openMobileSidebar = useCallback(() => setMobileSidebarOpen(true), [])

	return (
		<div className="min-h-screen bg-[#F4F5F7]">
			<Sidebar isOpen={mobileSidebarOpen} onClose={closeMobileSidebar} />

			<div className="lg:ps-64 flex min-h-screen flex-col">
				<Header onOpenMobileSidebar={openMobileSidebar} user={user} />
				<main className="p-4 sm:p-6 2xl:p-10 flex-1">{children}</main>
			</div>
		</div>
	)
}

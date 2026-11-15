'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { IApplication } from '@/types/domain'
import { Button } from '@/components/ui/button'
import { ApplicationStatusModal } from './ApplicationStatusModal'
import { Edit3, ArrowRight } from 'lucide-react'

interface ApplicationDetailActionsProps {
	application: IApplication
}

export function ApplicationDetailActions({
	application,
}: ApplicationDetailActionsProps) {
	const [statusModalOpen, setStatusModalOpen] = useState(false)

	return (
		<div className="flex items-center gap-2">
			<Link
				href="/applications"
				className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
			>
				<ArrowRight className="h-4 w-4" />
				<span>بازگشت به لیست</span>
			</Link>

			<Button
				variant="primary"
				size="sm"
				onClick={() => setStatusModalOpen(true)}
				className="gap-1.5"
			>
				<Edit3 className="h-4 w-4" />
				<span>تغییر وضعیت پرونده</span>
			</Button>

			<ApplicationStatusModal
				application={application}
				isOpen={statusModalOpen}
				onClose={() => setStatusModalOpen(false)}
			/>
		</div>
	)
}

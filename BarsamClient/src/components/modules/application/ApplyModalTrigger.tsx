'use client'

import React from 'react'
import { useApplicationModal } from '@/context/ApplicationModalContext'

interface ApplyModalTriggerProps {
	children: React.ReactNode
	className?: string
	planId?: string
}

export function ApplyModalTrigger({
	children,
	className,
	planId,
}: ApplyModalTriggerProps) {
	const { openModal } = useApplicationModal()

	return (
		<button
			type="button"
			onClick={() => openModal(planId)}
			className={className}
		>
			{children}
		</button>
	)
}

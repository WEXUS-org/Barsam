'use client'

import { useEffect, useState, ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface PortalProps {
	children: ReactNode
}

/**
 * Renders children into `document.body` via React Portal.
 * Solves CSS containing block issues caused by ancestor CSS transforms or overflow constraints.
 */
export function Portal({ children }: PortalProps) {
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	if (!mounted || typeof document === 'undefined') {
		return null
	}

	return createPortal(children, document.body)
}

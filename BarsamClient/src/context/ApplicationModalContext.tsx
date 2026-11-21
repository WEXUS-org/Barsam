'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { ApplicationModal } from '@/components/modules/application/ApplicationModal'

interface ApplicationModalContextType {
	isOpen: boolean
	selectedPlanId: string
	openModal: (planId?: string) => void
	closeModal: () => void
}

const ApplicationModalContext = createContext<ApplicationModalContextType>({
	isOpen: false,
	selectedPlanId: '',
	openModal: () => {},
	closeModal: () => {},
})

export function useApplicationModal() {
	return useContext(ApplicationModalContext)
}

export function ApplicationModalProvider({
	children,
}: {
	children: React.ReactNode
}) {
	const [isOpen, setIsOpen] = useState(false)
	const [selectedPlanId, setSelectedPlanId] = useState('')

	const openModal = useCallback((planId?: string) => {
		if (planId) {
			setSelectedPlanId(planId)
		}
		setIsOpen(true)
	}, [])

	const closeModal = useCallback(() => {
		setIsOpen(false)
		if (typeof window !== 'undefined' && window.location.hash.includes('apply')) {
			window.history.replaceState(
				null,
				'',
				window.location.pathname + window.location.search,
			)
		}
	}, [])

	useEffect(() => {
		const checkUrlHash = () => {
			if (typeof window === 'undefined') return
			const hash = window.location.hash
			if (hash === '#apply' || hash.startsWith('#apply')) {
				const params = new URLSearchParams(window.location.search)
				const planId = params.get('planId') || undefined
				openModal(planId)
			}
		}

		checkUrlHash()
		window.addEventListener('hashchange', checkUrlHash)
		window.addEventListener('popstate', checkUrlHash)
		return () => {
			window.removeEventListener('hashchange', checkUrlHash)
			window.removeEventListener('popstate', checkUrlHash)
		}
	}, [openModal])

	return (
		<ApplicationModalContext.Provider
			value={{
				isOpen,
				selectedPlanId,
				openModal,
				closeModal,
			}}
		>
			{children}
			<ApplicationModal
				isOpen={isOpen}
				onClose={closeModal}
				initialPlanId={selectedPlanId}
			/>
		</ApplicationModalContext.Provider>
	)
}

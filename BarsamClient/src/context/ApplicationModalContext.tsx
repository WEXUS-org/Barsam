'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, Suspense } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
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

function parseApplyFromUrl(): { shouldOpen: boolean; planId: string } {
	if (typeof window === 'undefined') {
		return { shouldOpen: false, planId: '' }
	}

	const params = new URLSearchParams(window.location.search)
	const applyParam = params.get('apply')
	const hasApplyQuery = params.has('apply') && applyParam !== 'false' && applyParam !== '0'

	const hash = window.location.hash
	const hasApplyHash = hash === '#apply' || hash.startsWith('#apply')

	if (!hasApplyQuery && !hasApplyHash) {
		return { shouldOpen: false, planId: '' }
	}

	let planId = params.get('planId') || ''
	if (!planId && hash.includes('planId=')) {
		const match = hash.match(/planId=([^&]+)/)
		if (match?.[1]) {
			try {
				planId = decodeURIComponent(match[1])
			} catch {
				planId = match[1]
			}
		}
	}

	return { shouldOpen: true, planId }
}

function buildApplyUrl(planId?: string): string {
	const url = new URL(window.location.href)
	url.searchParams.set('apply', 'true')
	if (planId) {
		url.searchParams.set('planId', planId)
	} else {
		url.searchParams.delete('planId')
	}
	if (url.hash.startsWith('#apply')) {
		url.hash = ''
	}
	return url.pathname + url.search + url.hash
}

function buildCleanUrl(): string {
	const url = new URL(window.location.href)
	url.searchParams.delete('apply')
	url.searchParams.delete('planId')
	if (url.hash.startsWith('#apply')) {
		url.hash = ''
	}
	return url.pathname + url.search + url.hash
}

function ApplicationModalUrlSync({
	onSyncUrl,
}: {
	onSyncUrl: (shouldOpen: boolean, planId: string) => void
}) {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const searchKey = searchParams.toString()

	useEffect(() => {
		const sync = () => {
			const { shouldOpen, planId } = parseApplyFromUrl()
			onSyncUrl(shouldOpen, planId)
		}

		sync()
		window.addEventListener('hashchange', sync)
		window.addEventListener('popstate', sync)
		return () => {
			window.removeEventListener('hashchange', sync)
			window.removeEventListener('popstate', sync)
		}
	}, [pathname, searchKey, onSyncUrl])

	return null
}

export function ApplicationModalProvider({ children }: { children: React.ReactNode }) {
	const [isOpen, setIsOpen] = useState(false)
	const [selectedPlanId, setSelectedPlanId] = useState('')

	const syncFromUrl = useCallback((shouldOpen: boolean, planId: string) => {
		if (shouldOpen) {
			setSelectedPlanId(planId)
			setIsOpen(true)
		} else {
			setIsOpen(false)
			setSelectedPlanId('')
		}
	}, [])

	const openModal = useCallback((planId?: string) => {
		const normalizedPlanId = planId || ''
		setSelectedPlanId(normalizedPlanId)
		setIsOpen(true)

		if (typeof window !== 'undefined') {
			const alreadyInUrl = parseApplyFromUrl().shouldOpen
			const nextUrl = buildApplyUrl(normalizedPlanId || undefined)
			const currentUrl =
				window.location.pathname + window.location.search + window.location.hash
			if (nextUrl !== currentUrl) {
				if (alreadyInUrl) {
					window.history.replaceState(null, '', nextUrl)
				} else {
					window.history.pushState(null, '', nextUrl)
				}
			}
		}
	}, [])

	const closeModal = useCallback(() => {
		setIsOpen(false)
		setSelectedPlanId('')

		if (typeof window !== 'undefined') {
			const cleanUrl = buildCleanUrl()
			const currentUrl =
				window.location.pathname + window.location.search + window.location.hash
			if (cleanUrl !== currentUrl) {
				window.history.replaceState(null, '', cleanUrl)
			}
		}
	}, [])

	return (
		<ApplicationModalContext.Provider
			value={{
				isOpen,
				selectedPlanId,
				openModal,
				closeModal,
			}}
		>
			<Suspense fallback={null}>
				<ApplicationModalUrlSync onSyncUrl={syncFromUrl} />
			</Suspense>
			{children}
			<ApplicationModal isOpen={isOpen} onClose={closeModal} initialPlanId={selectedPlanId} />
		</ApplicationModalContext.Provider>
	)
}

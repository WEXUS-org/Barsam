'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Pagination } from '@/components/ui/pagination'

interface ApplicationPaginationProps {
	currentPage: number
	totalPages: number
}

export function ApplicationPagination({
	currentPage,
	totalPages,
}: ApplicationPaginationProps) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	const handlePageChange = (page: number) => {
		const params = new URLSearchParams(searchParams.toString())
		params.set('page', String(page))
		router.push(`${pathname}?${params.toString()}`)
	}

	return (
		<Pagination
			currentPage={currentPage}
			totalPages={totalPages}
			onPageChange={handlePageChange}
		/>
	)
}

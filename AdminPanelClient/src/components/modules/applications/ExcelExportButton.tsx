'use client'

import React, { useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

interface ExcelExportButtonProps {
	searchParams?: Record<string, string | undefined>
}

export function ExcelExportButton({
	searchParams = {},
}: ExcelExportButtonProps) {
	const [isExporting, setIsExporting] = useState(false)

	const handleExport = async () => {
		try {
			setIsExporting(true)
			const params = new URLSearchParams()
			Object.entries(searchParams).forEach(([k, v]) => {
				if (v) params.set(k, v)
			})

			const url = `/api/export/applications${params.toString() ? `?${params.toString()}` : ''}`
			const response = await fetch(url, {
				credentials: 'include',
			})

			if (!response.ok) {
				throw new Error('Export failed')
			}

			const blob = await response.blob()
			const downloadUrl = window.URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = downloadUrl
			a.download = `barsam_applications_${Date.now()}.xlsx`
			document.body.appendChild(a)
			a.click()
			window.URL.revokeObjectURL(downloadUrl)
			document.body.removeChild(a)

			toast.success('فایل اکسل متقاضیان با موفقیت بارگیری شد.')
		} catch {
			toast.error('خطا در دریافت فایل خروجی اکسل.')
		} finally {
			setIsExporting(false)
		}
	}

	return (
		<button
			type="button"
			onClick={handleExport}
			disabled={isExporting}
			className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
		>
			<Download className="h-4 w-4" />
			<span>{isExporting ? 'در حال تهیه فایل...' : 'خروجی اکسل'}</span>
		</button>
	)
}

'use server'

import { serverFetch } from '@/lib/api-client'
import { ActionResult } from '@/types/api'

interface PresignedUrlResponse {
	uploadUrl: string
	fileUrl: string
	publicUrl?: string
	key: string
	fileType: string
	fileSize: number
}

export async function getPresignedUploadUrlAction(
	fileName: string,
	fileType: string,
	fileSize: number,
	folder: string = 'articles',
): Promise<ActionResult<{ uploadUrl: string; publicUrl: string }>> {
	try {
		const { data, error } = await serverFetch<PresignedUrlResponse>(
			'/media/presigned-url',
			{
				method: 'POST',
				body: JSON.stringify({
					fileName,
					fileType,
					fileSize,
					folder,
				}),
			},
		)

		if (error || !data) {
			return {
				success: false,
				message: error || 'Failed to generate upload URL',
			}
		}

		return {
			success: true,
			data: {
				uploadUrl: data.uploadUrl,
				publicUrl: data.publicUrl || data.fileUrl,
			},
		}
	} catch (err: any) {
		return {
			success: false,
			message: err?.message || 'Server error occurred during upload request',
		}
	}
}

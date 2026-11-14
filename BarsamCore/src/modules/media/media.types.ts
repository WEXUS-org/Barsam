/**
 * Media & Object Storage Types for MinIO Integration
 */

export const ALLOWED_IMAGE_MIME_TYPES = [
	'image/webp',
	'image/svg+xml',
	'image/jpeg',
	'image/png',
] as const

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number]

export const ALLOWED_IMAGE_EXTENSIONS = [
	'.webp',
	'.svg',
	'.jpg',
	'.jpeg',
	'.png',
] as const

export const ALLOWED_MEDIA_FOLDERS = [
	'product',
	'brand-logos',
	'category-thumbnails',
	'avatars',
	'general',
	'payment-receipts',
	'documents',
	'articles',
	'announcements',
	'plans',
	'banners',
] as const

export type MediaFolder = (typeof ALLOWED_MEDIA_FOLDERS)[number]

export interface GetPresignedUrlDto {
	fileName: string
	fileType: AllowedImageMimeType
	fileSize: number
	folder?: MediaFolder
}

export interface PresignedUrlResponse {
	uploadUrl: string
	fileUrl: string
	key: string
	bucket: string
	folder: string
	fileType: string
	fileSize: number
	expiresIn: number
	postPolicy?: { postURL: string; formData: Record<string, any> }
}

export interface DeleteMediaDto {
	key: string
}

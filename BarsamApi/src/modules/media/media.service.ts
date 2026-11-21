import { Client as MinioClient } from 'minio'
import path from 'path'
import crypto from 'crypto'
import { env } from '../../common/config/env'
import { logger } from '../../common/tools/logger'
import { CustomError } from '../../common/exceptions/customError'
import {
	GetPresignedUrlDto,
	PresignedUrlResponse,
	MediaFolder,
	ALLOWED_IMAGE_MIME_TYPES,
} from './media.types'

export class MediaService {
	private readonly minioClient: MinioClient
	private readonly bucketName: string
	private bucketEnsured = false

	constructor() {
		this.bucketName = env.MINIO_BUCKET_NAME || 'barsam'
		this.minioClient = new MinioClient({
			endPoint: env.MINIO_ENDPOINT || 'localhost',
			port: env.MINIO_PORT || 9000,
			useSSL: env.MINIO_USE_SSL || false,
			accessKey: env.MINIO_ACCESS_KEY || 'minioadmin',
			secretKey: env.MINIO_SECRET_KEY || 'minioadmin',
		})
	}

	/**
	 * Ensures the target bucket exists in MinIO and has public-read policy applied
	 */
	public async ensureBucket(): Promise<void> {
		if (this.bucketEnsured) return

		try {
			const exists = await this.minioClient.bucketExists(this.bucketName)
			if (!exists) {
				await this.minioClient.makeBucket(this.bucketName)
				logger.info(
					`Bucket '${this.bucketName}' created successfully.`,
					'MediaService',
				)
			}

			// Apply prefix-level public-read policy strictly for public catalog media assets.
			// Sensitive folders (e.g. 'payment-receipts', 'documents') remain strictly private and require presigned GET URLs.
			const publicReadPolicy = {
				Version: '2012-10-17',
				Statement: [
					{
						Sid: 'PublicCatalogAssetsOnly',
						Effect: 'Allow',
						Principal: '*',
						Action: ['s3:GetObject'],
						Resource: [
							`arn:aws:s3:::${this.bucketName}/product/*`,
							`arn:aws:s3:::${this.bucketName}/brand-logos/*`,
							`arn:aws:s3:::${this.bucketName}/category-thumbnails/*`,
							`arn:aws:s3:::${this.bucketName}/avatars/*`,
							`arn:aws:s3:::${this.bucketName}/general/*`,
							`arn:aws:s3:::${this.bucketName}/articles/*`,
							`arn:aws:s3:::${this.bucketName}/announcements/*`,
							`arn:aws:s3:::${this.bucketName}/plans/*`,
							`arn:aws:s3:::${this.bucketName}/banners/*`,
						],
					},
				],
			}

			try {
				await this.minioClient.setBucketPolicy(
					this.bucketName,
					JSON.stringify(publicReadPolicy),
				)
			} catch (policyErr) {
				logger.warn(
					`Could not set bucket policy on '${this.bucketName}': ${(policyErr as Error).message}`,
					'MediaService',
				)
			}
			this.bucketEnsured = true
		} catch (error) {
			logger.error(
				`Failed to ensure bucket '${this.bucketName}': ${(error as Error).message}`,
				'MediaService',
			)
			// Do not block application flow if bucket check fails temporarily
		}
	}

	/**
	 * Generates a pre-signed PUT URL for direct client-to-MinIO uploads.
	 * Formats key as: {folder}/{YYYY-MM-DD}/{sanitizedName}-{timestamp}-{hash}.{ext}
	 */
	public async generatePresignedUploadUrl(
		dto: GetPresignedUrlDto,
		userId?: string,
	): Promise<PresignedUrlResponse> {
		const MAX_FILE_SIZE = env.MEDIA_MAX_FILE_SIZE_MB * 1024 * 1024

		if (
			!dto.fileType ||
			!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
				dto.fileType,
			)
		) {
			throw new CustomError(
				400,
				`Invalid file type '${dto.fileType}'. Allowed types are: ${ALLOWED_IMAGE_MIME_TYPES.join(', ')}.`,
			)
		}

		if (
			!dto.fileSize ||
			dto.fileSize <= 0 ||
			dto.fileSize > MAX_FILE_SIZE
		) {
			throw new CustomError(
				400,
				`File size (${dto.fileSize} bytes) exceeds maximum allowed limit of ${env.MEDIA_MAX_FILE_SIZE_MB}MB.`,
			)
		}

		await this.ensureBucket()

		const folder: MediaFolder = dto.folder || 'general'

		// Extract date in YYYY-MM-DD format
		const todayDate = new Date().toISOString().slice(0, 10)

		// Sanitize base filename and preserve lowercase extension
		const ext = path.extname(dto.fileName).toLowerCase()
		const rawBaseName = path.basename(dto.fileName, ext)
		const sanitizedBaseName =
			rawBaseName
				.toLowerCase()
				.replace(/[^a-z0-9_-]/g, '-')
				.replace(/-+/g, '-')
				.replace(/^-|-$/g, '')
				.slice(0, 50) || 'media'

		// Collision-free timestamp & random hash for instant cache busting
		const timestamp = Date.now()
		const randomSuffix = crypto.randomBytes(4).toString('hex')
		const uniqueFileName = `${sanitizedBaseName}-${timestamp}-${randomSuffix}${ext}`

		// Full object key formatted per requirements: folder/YYYY-MM-DD/uniqueFileName
		const objectKey = `${folder}/${todayDate}/${uniqueFileName}`

		// URL expiration: 15 minutes (900 seconds)
		const expiresIn = 15 * 60

		try {
			const uploadUrl = await this.minioClient.presignedPutObject(
				this.bucketName,
				objectKey,
				expiresIn,
			)

			let postPolicyData:
				{ postURL: string; formData: Record<string, any> } | undefined
			try {
				const policy = this.minioClient.newPostPolicy()
				policy.setBucket(this.bucketName)
				policy.setKey(objectKey)
				policy.setExpires(new Date(Date.now() + expiresIn * 1000))
				policy.setContentLengthRange(1, MAX_FILE_SIZE)
				policy.setContentType(dto.fileType)
				postPolicyData = (await this.minioClient.presignedPostPolicy(
					policy,
				)) as {
					postURL: string
					formData: Record<string, any>
				}
			} catch (policyErr) {
				logger.warn(
					`Could not create presigned post policy: ${(policyErr as Error).message}`,
					'MediaService',
				)
			}

			// Permanent public delivery URL from CDN / MinIO
			const publicBase = env.MINIO_PUBLIC_URL.replace(/\/+$/, '')
			const fileUrl = publicBase.endsWith(`/${this.bucketName}`)
				? `${publicBase}/${objectKey}`
				: `${publicBase}/${this.bucketName}/${objectKey}`

			logger.info('Generated presigned upload URL', 'MediaService', {
				bucket: this.bucketName,
				key: objectKey,
				fileType: dto.fileType,
				fileSize: dto.fileSize,
				userId,
			})

			return {
				uploadUrl,
				fileUrl,
				key: objectKey,
				bucket: this.bucketName,
				folder,
				fileType: dto.fileType,
				fileSize: dto.fileSize,
				expiresIn,
				...(postPolicyData && { postPolicy: postPolicyData }),
			}
		} catch (error) {
			logger.error(
				`Failed to generate presigned upload URL: ${(error as Error).message}`,
				'MediaService',
			)
			throw new CustomError(
				500,
				'Failed to generate presigned upload URL. Please try again later.',
			)
		}
	}

	/**
	 * Deletes an object from the storage bucket
	 */
	public async deleteMedia(keyOrUrl: string, userId?: string): Promise<void> {
		await this.ensureBucket()

		const key = this.extractKey(keyOrUrl)

		try {
			await this.minioClient.removeObject(this.bucketName, key)
			logger.info('Media object removed successfully', 'MediaService', {
				bucket: this.bucketName,
				key,
				userId,
			})
		} catch (error) {
			logger.error(
				`Failed to delete media object '${key}': ${(error as Error).message}`,
				'MediaService',
			)
			throw new CustomError(
				500,
				'Failed to delete media object. Please try again later.',
			)
		}
	}

	/**
	 * Extracts canonical S3 object key from raw key or full public URL
	 */
	public extractKey(keyOrUrl: string): string {
		let clean = keyOrUrl.trim()
		if (clean.startsWith('http://') || clean.startsWith('https://')) {
			try {
				const parsed = new URL(clean)
				clean = parsed.pathname.replace(/^\/+/, '')
			} catch {
				// Keep clean
			}
		} else {
			clean = clean.split('?')[0].replace(/^\/+/, '')
		}

		if (clean.startsWith(`${this.bucketName}/`)) {
			clean = clean.slice(this.bucketName.length + 1)
		}

		const receiptIdx = clean.indexOf('payment-receipts/')
		if (receiptIdx > 0) {
			clean = clean.slice(receiptIdx)
		}

		const docIdx = clean.indexOf('documents/')
		if (docIdx > 0) {
			clean = clean.slice(docIdx)
		}

		return clean
	}

	/**
	 * Generates an authenticated, short-lived pre-signed GET URL for viewing private files
	 */
	public async generatePresignedDownloadUrl(
		keyOrUrl: string,
		userId?: string,
		expiresIn: number = 60 * 60,
	): Promise<{ downloadUrl: string; expiresIn: number; key: string }> {
		await this.ensureBucket()

		const key = this.extractKey(keyOrUrl)

		try {
			const downloadUrl = await this.minioClient.presignedGetObject(
				this.bucketName,
				key,
				expiresIn,
			)

			logger.info('Generated presigned download URL', 'MediaService', {
				bucket: this.bucketName,
				key,
				userId,
				expiresIn,
			})

			return {
				downloadUrl,
				expiresIn,
				key,
			}
		} catch (error) {
			logger.error(
				`Failed to generate presigned download URL for '${key}': ${(error as Error).message}`,
				'MediaService',
			)
			throw new CustomError(
				500,
				'Failed to generate secure download URL. Please try again later.',
			)
		}
	}
}

export const mediaService = new MediaService()

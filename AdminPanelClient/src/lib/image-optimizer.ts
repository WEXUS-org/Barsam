export const MAX_RAW_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB
export const MAX_OPTIMIZED_IMAGE_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB
export const MAX_IMAGE_DIMENSION = 1920
export const WEBP_INITIAL_QUALITY = 0.82
export const WEBP_FALLBACK_QUALITY = 0.7

export const ALLOWED_INPUT_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/gif',
	'image/svg+xml',
] as const

export type AllowedInputMimeType = (typeof ALLOWED_INPUT_MIME_TYPES)[number]

/**
 * Optimizes an image client-side prior to server upload.
 * - Enforces max 10 MB input size constraint.
 * - Preserves vector SVG images as-is (up to 2 MB).
 * - Converts raster images (JPEG, PNG, WebP, GIF) to compressed WebP.
 * - Scales dimensions down to fit within 1920x1920 while preserving aspect ratio.
 * - Guarantees output conforms to the 2 MB backend storage limit.
 */
export async function optimizeImage(file: File): Promise<File> {
	if (file.size > MAX_RAW_IMAGE_SIZE_BYTES) {
		throw new Error(
			`حجم فایل "${file.name}" بیشتر از سقف مجاز ۱۰ مگابایت است.`,
		)
	}

	const isAllowed = (ALLOWED_INPUT_MIME_TYPES as readonly string[]).includes(
		file.type,
	)
	if (!isAllowed) {
		throw new Error(
			`فرمت فایل "${file.name}" پشتیبانی نمی‌شود. فرمت‌های مجاز: JPG, PNG, WebP, GIF, SVG`,
		)
	}

	// SVG is a vector format and should not be rasterized into WebP
	if (file.type === 'image/svg+xml') {
		if (file.size > MAX_OPTIMIZED_IMAGE_SIZE_BYTES) {
			throw new Error(
				`حجم فایل SVG "${file.name}" بیشتر از سقف مجاز ۲ مگابایت است.`,
			)
		}
		return file
	}

	// For raster images, load into an Image element and render to canvas
	return new Promise<File>((resolve, reject) => {
		const objectUrl = URL.createObjectURL(file)
		const img = new Image()

		img.onload = async () => {
			URL.revokeObjectURL(objectUrl)
			try {
				const originWidth = img.naturalWidth || img.width
				const originHeight = img.naturalHeight || img.height

				let targetWidth = originWidth
				let targetHeight = originHeight

				if (
					targetWidth > MAX_IMAGE_DIMENSION ||
					targetHeight > MAX_IMAGE_DIMENSION
				) {
					const scale = Math.min(
						MAX_IMAGE_DIMENSION / targetWidth,
						MAX_IMAGE_DIMENSION / targetHeight,
					)
					targetWidth = Math.round(targetWidth * scale)
					targetHeight = Math.round(targetHeight * scale)
				}

				const canvas = document.createElement('canvas')
				canvas.width = targetWidth
				canvas.height = targetHeight

				const ctx = canvas.getContext('2d')
				if (!ctx) {
					throw new Error('محیط پردازش تصویر Canvas در دسترس نیست.')
				}

				ctx.imageSmoothingEnabled = true
				ctx.imageSmoothingQuality = 'high'
				ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

				// Helper to convert canvas to blob with given quality
				const encodeToWebp = (quality: number): Promise<Blob | null> =>
					new Promise((res) => {
						canvas.toBlob(res, 'image/webp', quality)
					})

				let blob = await encodeToWebp(WEBP_INITIAL_QUALITY)
				if (!blob) {
					throw new Error('خطا در تبدیل و بهینه‌سازی تصویر به فرمت WebP.')
				}

				// If compressed blob is still above 2 MB, attempt a second pass with lower quality
				if (blob.size > MAX_OPTIMIZED_IMAGE_SIZE_BYTES) {
					const fallbackBlob = await encodeToWebp(WEBP_FALLBACK_QUALITY)
					if (
						fallbackBlob &&
						fallbackBlob.size <= MAX_OPTIMIZED_IMAGE_SIZE_BYTES
					) {
						blob = fallbackBlob
					} else {
						throw new Error(
							`حجم تصویر پس از بهینه‌سازی هم‌چنان بیش از سقف ۲ مگابایت است.`,
						)
					}
				}

				const dotIndex = file.name.lastIndexOf('.')
				const rawBaseName =
					dotIndex !== -1
						? file.name.substring(0, dotIndex)
						: file.name
				const cleanBaseName =
					rawBaseName.replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_') ||
					'image'
				const webpFileName = `${cleanBaseName}.webp`

				const optimizedFile = new File([blob], webpFileName, {
					type: 'image/webp',
					lastModified: Date.now(),
				})

				resolve(optimizedFile)
			} catch (err) {
				reject(err)
			}
		}

		img.onerror = () => {
			URL.revokeObjectURL(objectUrl)
			reject(new Error(`خطا در بازخوانی فایل تصویر "${file.name}".`))
		}

		img.src = objectUrl
	})
}

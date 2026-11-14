const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const dotenv = require('dotenv')

dotenv.config()

const { connectDB, disconnectDB } = require('../dist/common/config/db')
const {
	redisClient,
	connectRedis,
	disconnectRedis,
} = require('../dist/common/config/redis')
const { seedAdmin } = require('../dist/common/seeding/adminSeeding')
const { ArticleModel } = require('../dist/modules/articles/article.model')
const {
	AnnouncementModel,
} = require('../dist/modules/announcements/announcement.model')
const { UserModel } = require('../dist/modules/users/user.model')
const app = require('../dist/app').default

let server
let baseUrl
let adminCookie

function request(method, path, body = null, headers = {}) {
	return new Promise((resolve, reject) => {
		const url = new URL(path, baseUrl)
		const options = {
			method,
			headers: {
				'Content-Type': 'application/json',
				...headers,
			},
		}

		const req = http.request(url, options, (res) => {
			let data = ''
			res.on('data', (chunk) => (data += chunk))
			res.on('end', () => {
				let parsed
				try {
					parsed = JSON.parse(data)
				} catch {
					parsed = data
				}
				resolve({
					statusCode: res.statusCode,
					headers: res.headers,
					body: parsed,
				})
			})
		})

		req.on('error', reject)

		if (body) {
			req.write(typeof body === 'string' ? body : JSON.stringify(body))
		}
		req.end()
	})
}

test.before(async () => {
	await connectDB()
	await connectRedis()
	await seedAdmin()

	await ArticleModel.deleteMany({ slug: /^test-art-/ })
	await AnnouncementModel.deleteMany({ slug: /^test-ann-/ })

	await new Promise((resolve) => {
		server = app.listen(0, () => {
			const port = server.address().port
			baseUrl = `http://127.0.0.1:${port}`
			resolve()
		})
	})

	const loginRes = await request('POST', '/api/v1/auth/login/password', {
		phone: process.env.ADMIN_DEFAULT_PHONE || '+989120000000',
		password: process.env.ADMIN_DEFAULT_PASSWORD || 'AdminPass@2026!',
	})
	assert.equal(loginRes.statusCode, 200)
	const setCookie = loginRes.headers['set-cookie']
	const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie
	adminCookie = cookieStr.split(';')[0]
})

test.after(async () => {
	await ArticleModel.deleteMany({ slug: /^test-art-/ })
	await AnnouncementModel.deleteMany({ slug: /^test-ann-/ })
	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}
	await disconnectDB()
	await disconnectRedis()
})

test('Articles: 1. Admin creates draft & published articles with visibility filtering', async () => {
	const draftSlug = 'test-art-draft-guide'
	const publishedSlug = 'test-art-leasing-guide'

	await ArticleModel.deleteMany({
		slug: { $in: [draftSlug, publishedSlug] },
	})

	// Create draft article
	const draftRes = await request(
		'POST',
		'/api/v1/articles',
		{
			title: 'پیش‌نویس راهنمای لیزینگ خودرو',
			slug: draftSlug,
			excerpt: 'خلاصه مقاله پیش نویس',
			content: 'محتوای متنی کامل مقاله پیش نویس',
			category: 'leasing',
			tags: ['خودرو', 'لیزینگ'],
			readTimeMinutes: 5,
			isPublished: false,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(draftRes.statusCode, 201)
	assert.equal(draftRes.body.data.isPublished, false)
	assert.equal(draftRes.body.data.publishedAt, null)

	// Create published article
	const pubRes = await request(
		'POST',
		'/api/v1/articles',
		{
			title: 'راهنمای جامع دریافت تسهیلات خودرو برسام',
			slug: publishedSlug,
			excerpt: 'راهنمای گام به گام مراحل ثبت درخواست و دریافت وام خودرو',
			content: 'متن تفصیلی راهنمای تسهیلات و شرایط ضامنین و مدارک شغلی',
			category: 'guide',
			tags: ['وام', 'برسام'],
			readTimeMinutes: 8,
			isPublished: true,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(pubRes.statusCode, 201)
	assert.equal(pubRes.body.data.isPublished, true)
	assert.ok(pubRes.body.data.publishedAt)

	// Public listing: only published article should appear
	const publicListRes = await request('GET', '/api/v1/articles')
	assert.equal(publicListRes.statusCode, 200)
	const publishedArticles = publicListRes.body.data
	const foundDraft = publishedArticles.find((a) => a.slug === draftSlug)
	const foundPub = publishedArticles.find((a) => a.slug === publishedSlug)

	assert.equal(
		foundDraft,
		undefined,
		'Draft article must NOT appear in public listing',
	)
	assert.ok(foundPub, 'Published article must appear in public listing')
})

test('Articles: 2. View article by slug atomically increments viewsCount', async () => {
	const slug = 'test-art-leasing-guide'

	// First view
	const view1Res = await request('GET', `/api/v1/articles/${slug}`)
	assert.equal(view1Res.statusCode, 200)
	assert.equal(
		view1Res.body.data.viewsCount,
		1,
		'First view must increment viewsCount to 1',
	)

	// Second view
	const view2Res = await request('GET', `/api/v1/articles/${slug}`)
	assert.equal(view2Res.statusCode, 200)
	assert.equal(
		view2Res.body.data.viewsCount,
		2,
		'Second view must increment viewsCount to 2',
	)

	// Check DB persistence directly
	const inDb = await ArticleModel.findOne({ slug })
	assert.equal(inDb.viewsCount, 2)
})

test('Articles: 3. Admin updates (PATCH) & deletes (DELETE) article', async () => {
	const slug = 'test-art-draft-guide'
	let article = await ArticleModel.findOne({ slug })
	if (!article) {
		const adminUser = await UserModel.findOne({ role: 'ADMIN' })
		article = await ArticleModel.create({
			title: 'پیش‌نویس راهنمای لیزینگ خودرو',
			slug,
			excerpt: 'خلاصه مقاله پیش نویس',
			content: 'محتوای متنی کامل مقاله پیش نویس',
			category: 'leasing',
			tags: ['خودرو', 'لیزینگ'],
			readTimeMinutes: 5,
			isPublished: false,
			author: adminUser._id,
		})
	}
	assert.ok(article)

	// Publish draft via PATCH
	const patchRes = await request(
		'PATCH',
		`/api/v1/articles/${article._id}`,
		{
			title: 'عنوان بروزرسانی شده مقاله',
			isPublished: true,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(patchRes.statusCode, 200)
	assert.equal(patchRes.body.data.isPublished, true)
	assert.ok(patchRes.body.data.publishedAt)

	// Delete article
	const deleteRes = await request(
		'DELETE',
		`/api/v1/articles/${article._id}`,
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(deleteRes.statusCode, 200)

	const afterDelete = await ArticleModel.findById(article._id)
	assert.equal(afterDelete, null)
})

test('Announcements: 4. Admin creates announcements & pinned ones are sorted first', async () => {
	const unpinnedSlug = 'test-ann-regular-1'
	const pinnedSlug = 'test-ann-pinned-1'

	await AnnouncementModel.deleteMany({
		slug: { $in: [unpinnedSlug, pinnedSlug] },
	})

	// 1. Create regular announcement first
	await request(
		'POST',
		'/api/v1/announcements',
		{
			title: 'اطلاعیه ساعات کاری ایام تعطیلات',
			slug: unpinnedSlug,
			summary: 'ساعات کاری شعب برسام در تعطیلات نوروزی',
			content:
				'محتوای کامل ساعات کاری و نحوه پاسخگویی تلفنی و پشتیبانی آنلاین',
			announcementNumber: '۱۴۰۵/۰۱',
			isPinned: false,
			isPublished: true,
		},
		{ Cookie: adminCookie },
	)

	// 2. Create pinned announcement second
	await request(
		'POST',
		'/api/v1/announcements',
		{
			title: 'اطلاعیه مهم: آغاز ثبت‌نام تسهیلات جدید سال ۱۴۰۵',
			slug: pinnedSlug,
			summary: 'آغاز دور جدید پذیرش درخواست‌های سرمایه در گردش',
			content: 'جزئیات کامل نرخ سود، سقف تسهیلات و اولویت‌های متقاضیان',
			announcementNumber: '۱۴۰۵/۰۲',
			isPinned: true,
			isPublished: true,
		},
		{ Cookie: adminCookie },
	)

	// Public listing: pinned announcement must be the first item
	const pubRes = await request('GET', '/api/v1/announcements')
	assert.equal(pubRes.statusCode, 200)
	const items = pubRes.body.data
	assert.ok(items.length >= 2)

	const firstItem = items[0]
	assert.equal(
		firstItem.slug,
		pinnedSlug,
		'Pinned announcement must be ordered first',
	)
	assert.equal(firstItem.isPinned, true)

	// Single announcement lookup by slug
	const singleRes = await request(
		'GET',
		`/api/v1/announcements/${pinnedSlug}`,
	)
	assert.equal(singleRes.statusCode, 200)
	assert.equal(singleRes.body.data.slug, pinnedSlug)
	assert.equal(singleRes.body.data.announcementNumber, '۱۴۰۵/۰۲')
})

test('Announcements: 5. Admin updates and deletes announcement', async () => {
	const slug = 'test-ann-regular-1'
	let announcement = await AnnouncementModel.findOne({ slug })
	if (!announcement) {
		announcement = await AnnouncementModel.create({
			title: 'اطلاعیه ساعات کاری ایام تعطیلات',
			slug,
			summary: 'اطلاعیه خلاصه ساعات کاری نوروز',
			content: 'محتوای متنی کامل اطلاعیه ساعات کاری...',
			announcementNumber: '۱۴۰۵/۰۱',
			isPinned: false,
			isPublished: true,
		})
	}
	assert.ok(announcement)

	const patchRes = await request(
		'PATCH',
		`/api/v1/announcements/${announcement._id}`,
		{
			title: 'اطلاعیه اصلاح شده ساعات کاری',
			isPinned: true,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(patchRes.statusCode, 200)
	assert.equal(patchRes.body.data.title, 'اطلاعیه اصلاح شده ساعات کاری')
	assert.equal(patchRes.body.data.isPinned, true)

	// Delete
	const deleteRes = await request(
		'DELETE',
		`/api/v1/announcements/${announcement._id}`,
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(deleteRes.statusCode, 200)

	const check = await AnnouncementModel.findById(announcement._id)
	assert.equal(check, null)
})

test('Articles & Announcements: 6. Regex special characters in search and empty query params succeed (200)', async () => {
	const artRegexRes = await request(
		'GET',
		'/api/v1/articles?search=' + encodeURIComponent('Art([*+'),
	)
	assert.equal(artRegexRes.statusCode, 200)
	assert.equal(artRegexRes.body.success, true)

	const annRegexRes = await request(
		'GET',
		'/api/v1/announcements?search=' + encodeURIComponent('Ann([*+'),
	)
	assert.equal(annRegexRes.statusCode, 200)
	assert.equal(annRegexRes.body.success, true)

	const emptyQueryRes = await request(
		'GET',
		'/api/v1/articles?category=&tag=&search=',
	)
	assert.equal(emptyQueryRes.statusCode, 200)
	assert.equal(emptyQueryRes.body.success, true)
})

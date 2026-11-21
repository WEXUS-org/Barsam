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
const { ContactModel } = require('../dist/modules/contacts/contact.model')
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

	await ContactModel.deleteMany({ phone: /^\+98912555/ })
	const contactKeys = await redisClient.keys('contact:ratelimit:*')
	if (contactKeys.length > 0) {
		await Promise.all(contactKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('contact:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('contact:ratelimit:ip:127.0.0.1')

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

test.beforeEach(async () => {
	const contactKeys = await redisClient.keys('contact:ratelimit:*')
	if (contactKeys.length > 0) {
		await Promise.all(contactKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('contact:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('contact:ratelimit:ip:127.0.0.1')
})

test.after(async () => {
	await ContactModel.deleteMany({ phone: /^\+98912555/ })
	const contactKeys = await redisClient.keys('contact:ratelimit:*')
	if (contactKeys.length > 0) {
		await Promise.all(contactKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('contact:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('contact:ratelimit:ip:127.0.0.1')
	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}
	await disconnectDB()
	await disconnectRedis()
})

test('Contacts: 1. Validate edge rejection on malformed inputs', async () => {
	// A. Missing required fields
	const emptyRes = await request('POST', '/api/v1/contacts', {})
	assert.equal(emptyRes.statusCode, 422)

	// B. Invalid phone format (not E.164)
	const badPhoneRes = await request('POST', '/api/v1/contacts', {
		fullName: 'کاربر تستی',
		phone: '09125550001',
		subject: 'leasing-plans',
		message: 'پیام تستی درخواست راهنمایی طرح‌های لیزینگ',
	})
	assert.equal(badPhoneRes.statusCode, 422)

	// C. Invalid subject enum
	const badSubjectRes = await request('POST', '/api/v1/contacts', {
		fullName: 'کاربر تستی',
		phone: '+989125550001',
		subject: 'invalid-subject',
		message: 'پیام تستی با موضوع نامعتبر',
	})
	assert.equal(badSubjectRes.statusCode, 422)
})

test('Contacts: 2. Submit valid contact message & verify persistence', async () => {
	const phone = '+989125550001'
	await redisClient.del('contact:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('contact:ratelimit:ip:127.0.0.1')

	const submitRes = await request('POST', '/api/v1/contacts', {
		fullName: 'محمدرضا باقری',
		phone,
		subject: 'partnership',
		message: 'پیشنهاد همکاری در زمینه تامین سرمایه در گردش و عاملیت فروش',
	})

	assert.equal(submitRes.statusCode, 201)
	assert.equal(submitRes.body.success, true)
	assert.equal(submitRes.body.data.fullName, 'محمدرضا باقری')
	assert.equal(submitRes.body.data.subject, 'partnership')
	assert.equal(submitRes.body.data.status, 'PENDING')

	const inDb = await ContactModel.findOne({ phone })
	assert.ok(inDb)
	assert.equal(inDb.status, 'PENDING')
})

test('Contacts: 3. Redis IP anti-spam rate limiting enforcement (429)', async () => {
	const ipKey = 'contact:ratelimit:ip:::ffff:127.0.0.1'
	const ipKeyPlain = 'contact:ratelimit:ip:127.0.0.1'

	// Set count to limit (5)
	await redisClient.set(ipKey, '5')
	await redisClient.set(ipKeyPlain, '5')

	const limitedRes = await request('POST', '/api/v1/contacts', {
		fullName: 'اسپمر',
		phone: '+989125550099',
		subject: 'other',
		message: 'پیام اسپم مکرر',
	})

	assert.equal(limitedRes.statusCode, 429)

	// Clean up
	await redisClient.del(ipKey)
	await redisClient.del(ipKeyPlain)
})

test('Contacts: 4. Admin triage, filtering & status transition with notes', async () => {
	let contact = await ContactModel.findOne({ phone: '+989125550001' })
	if (!contact) {
		contact = await ContactModel.create({
			fullName: 'محمدرضا باقری',
			phone: '+989125550001',
			subject: 'partnership',
			message: 'پیشنهاد همکاری در زمینه تامین سرمایه در گردش',
			status: 'PENDING',
			ip: '127.0.0.1',
			userAgent: 'test-agent',
		})
	}
	assert.ok(contact)

	// Admin list with filter
	const listRes = await request(
		'GET',
		'/api/v1/contacts?status=PENDING&subject=partnership',
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(listRes.statusCode, 200)
	assert.ok(Array.isArray(listRes.body.data))
	const found = listRes.body.data.find(
		(c) => c._id === contact._id.toString(),
	)
	assert.ok(found)

	// Admin single lookup by ID
	const getByIdRes = await request(
		'GET',
		`/api/v1/contacts/${contact._id}`,
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(getByIdRes.statusCode, 200)
	assert.equal(getByIdRes.body.data._id, contact._id.toString())

	// Admin updates status to IN_PROGRESS
	const patchRes = await request(
		'PATCH',
		`/api/v1/contacts/${contact._id}`,
		{
			status: 'IN_PROGRESS',
			adminNotes: 'با متقاضی تماس گرفته شد و جلسه هماهنگ شد.',
		},
		{ Cookie: adminCookie },
	)
	assert.equal(patchRes.statusCode, 200)
	assert.equal(patchRes.body.data.status, 'IN_PROGRESS')
	assert.equal(
		patchRes.body.data.adminNotes,
		'با متقاضی تماس گرفته شد و جلسه هماهنگ شد.',
	)

	// Admin resolves contact message
	const resolveRes = await request(
		'PATCH',
		`/api/v1/contacts/${contact._id}`,
		{
			status: 'RESOLVED',
			adminNotes: 'قرارداد همکاری منعقد و تیکت بسته شد.',
		},
		{ Cookie: adminCookie },
	)
	assert.equal(resolveRes.statusCode, 200)
	assert.equal(resolveRes.body.data.status, 'RESOLVED')
})

test('Contacts: 5. Regex special characters in search and empty query params succeed (200)', async () => {
	const regexSearchRes = await request(
		'GET',
		'/api/v1/contacts?search=' + encodeURIComponent('Cont([*+'),
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(regexSearchRes.statusCode, 200)
	assert.equal(regexSearchRes.body.success, true)

	const emptyQueryRes = await request(
		'GET',
		'/api/v1/contacts?status=&subject=&search=&startDate=&endDate=',
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(emptyQueryRes.statusCode, 200)
	assert.equal(emptyQueryRes.body.success, true)
})

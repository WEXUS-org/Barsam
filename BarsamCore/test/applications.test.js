const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const dotenv = require('dotenv')
const ExcelJS = require('exceljs')

dotenv.config()

const { connectDB, disconnectDB } = require('../dist/common/config/db')
const {
	redisClient,
	connectRedis,
	disconnectRedis,
} = require('../dist/common/config/redis')
const { seedAdmin } = require('../dist/common/seeding/adminSeeding')
const { UserModel } = require('../dist/modules/users/user.model')
const { PlanModel } = require('../dist/modules/plans/plan.model')
const {
	ApplicationModel,
} = require('../dist/modules/applications/application.model')
const app = require('../dist/app').default

let server
let baseUrl
let adminCookie

function request(method, path, body = null, headers = {}, isBinary = false) {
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
			const chunks = []
			res.on('data', (chunk) => chunks.push(chunk))
			res.on('end', () => {
				const buffer = Buffer.concat(chunks)
				if (isBinary) {
					resolve({
						statusCode: res.statusCode,
						headers: res.headers,
						buffer,
					})
					return
				}
				const data = buffer.toString('utf8')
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

	await ApplicationModel.deleteMany({ phone: /^\+98912777/ })
	await UserModel.deleteMany({ phone: /^\+98912777/ })
	await PlanModel.deleteMany({ slug: /^test-app-/ })

	await new Promise((resolve) => {
		server = app.listen(0, () => {
			const port = server.address().port
			baseUrl = `http://127.0.0.1:${port}`
			resolve()
		})
	})

	const appLimitKeys = await redisClient.keys('app:*')
	if (appLimitKeys.length > 0) {
		await Promise.all(appLimitKeys.map((k) => redisClient.del(k)))
	}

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
	const limitKeys = await redisClient.keys('app:ratelimit:*')
	if (limitKeys.length > 0) {
		await Promise.all(limitKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')
})

test.after(async () => {
	await ApplicationModel.deleteMany({ phone: /^\+98912777/ })
	await UserModel.deleteMany({ phone: /^\+98912777/ })
	await PlanModel.deleteMany({ slug: /^test-app-/ })
	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}
	const appLimitKeys = await redisClient.keys('app:*')
	if (appLimitKeys.length > 0) {
		await Promise.all(appLimitKeys.map((k) => redisClient.del(k)))
	}
	await disconnectDB()
	await disconnectRedis()
})

test('Applications: 1. Request OTP flow, cooldown & anti-spam rate limits', async () => {
	const phone = '+989127770001'
	await redisClient.del(`app:otp:${phone}`)
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')

	// A. Invalid phone format -> 422
	const invalidRes = await request(
		'POST',
		'/api/v1/applications/request-otp',
		{
			phone: '09127770001',
		},
	)
	assert.equal(invalidRes.statusCode, 422)

	// B. Valid OTP Request -> 200
	const validRes = await request('POST', '/api/v1/applications/request-otp', {
		phone,
	})
	assert.equal(validRes.statusCode, 200)
	assert.equal(validRes.body.success, true)
	assert.equal(validRes.body.data.expiresInSeconds, 120)

	// Verify code stored in Redis
	const storedCode = await redisClient.get(`app:otp:${phone}`)
	assert.ok(storedCode, 'OTP code must be in Redis')
	assert.equal(storedCode.length, 5)

	// C. Immediate re-request -> 429 Cooldown
	const cooldownRes = await request(
		'POST',
		'/api/v1/applications/request-otp',
		{ phone },
	)
	assert.equal(cooldownRes.statusCode, 429)

	// D. Daily Phone Limit: Simulate reaching limit
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.set(`app:ratelimit:phone:${phone}`, '3') // limit is 3

	const rateLimitedRes = await request(
		'POST',
		'/api/v1/applications/request-otp',
		{ phone },
	)
	assert.equal(rateLimitedRes.statusCode, 429)

	// Clean up
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')
})

test('Applications: 2. Submit application with OTP verification, user creation & code burning', async () => {
	const phone = '+989127770002'
	await redisClient.del(`app:otp:${phone}`)
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')
	await ApplicationModel.deleteMany({ phone })
	await UserModel.deleteMany({ phone })

	// Request OTP
	await request('POST', '/api/v1/applications/request-otp', { phone })
	const code = await redisClient.get(`app:otp:${phone}`)
	assert.ok(code)

	// Submit with wrong code -> 400
	const wrongCodeRes = await request('POST', '/api/v1/applications/submit', {
		phone,
		code: '99999',
		applicantName: 'احمد رضایی',
	})
	assert.equal(wrongCodeRes.statusCode, 400)

	// Submit with valid code & no planId (general application)
	const submitRes = await request('POST', '/api/v1/applications/submit', {
		phone,
		code,
		applicantName: 'احمد رضایی',
		nationalId: '0012345678',
		notes: 'درخواست تسهیلات عمومی برای خرید کالا',
	})
	assert.equal(submitRes.statusCode, 201)
	assert.equal(submitRes.body.success, true)
	assert.equal(submitRes.body.data.applicantName, 'احمد رضایی')
	assert.ok(
		submitRes.body.data.trackingNumber.startsWith('BRS-'),
		'Tracking number must start with BRS-',
	)
	assert.equal(submitRes.body.data.status, 'SUBMITTED')

	// Verify OTP code was burned in Redis
	const burnedCode = await redisClient.get(`app:otp:${phone}`)
	assert.equal(burnedCode, null, 'OTP code must be burned after submission')

	// Verify APPLICANT user was created in UserModel
	const createdUser = await UserModel.findOne({ phone })
	assert.ok(createdUser, 'Applicant user must be created in UserModel')
	assert.equal(createdUser.role, 'APPLICANT')
	assert.equal(createdUser.name, 'احمد رضایی')

	// Attempting to submit again with the burned code -> 400
	const resubmitRes = await request('POST', '/api/v1/applications/submit', {
		phone,
		code,
		applicantName: 'احمد رضایی',
	})
	assert.equal(resubmitRes.statusCode, 400)
})

test('Applications: 3. Submit application with planId denormalizes planTitle', async () => {
	const phone = '+989127770003'
	await redisClient.del(`app:otp:${phone}`)
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')

	// Create test plan
	const plan = await PlanModel.create({
		title: 'طرح اقساطی خودرو شاهین',
		slug: 'test-app-plan-shahin',
		subtitle: 'تسهیلات ۳۶ ماهه',
		category: 'VEHICLE_LEASING',
		maxAmountTomans: 400000000,
		maxAmountText: '۴۰۰ میلیون',
		minRepaymentMonths: 12,
		maxRepaymentMonths: 36,
		repaymentText: '۱۲ الی ۳۶',
		acceptanceStatus: 'ACCEPTING',
		acceptanceStatusText: 'فعال',
		priority: 5,
		isActive: true,
	})

	// Request OTP
	await request('POST', '/api/v1/applications/request-otp', { phone })
	const code = await redisClient.get(`app:otp:${phone}`)

	// Submit with planId
	const submitRes = await request('POST', '/api/v1/applications/submit', {
		phone,
		code,
		applicantName: 'سارا محمدی',
		planId: plan._id.toString(),
		notes: 'متقاضی خودرو شاهین اتوماتیک',
	})
	assert.equal(submitRes.statusCode, 201)
	assert.equal(
		submitRes.body.data.planTitle,
		'طرح اقساطی خودرو شاهین',
		'planTitle must be denormalized',
	)

	await PlanModel.deleteOne({ _id: plan._id })
})

test('Applications: 4. Admin updates application status with notes', async () => {
	let application = await ApplicationModel.findOne({
		phone: '+989127770002',
	})
	if (!application) {
		let applicantUser = await UserModel.findOne({ phone: '+989127770002' })
		if (!applicantUser) {
			applicantUser = await UserModel.create({
				phone: '+989127770002',
				name: 'احمد رضایی',
				role: 'APPLICANT',
				status: 'ACTIVE',
			})
		}
		application = await ApplicationModel.create({
			trackingNumber: 'BRS-1405-11111',
			applicantName: 'احمد رضایی',
			phone: '+989127770002',
			status: 'SUBMITTED',
			userId: applicantUser._id,
			ip: '127.0.0.1',
			userAgent: 'test-agent',
		})
	}
	assert.ok(application)

	// Admin updates status to IN_REVIEW
	const updateRes = await request(
		'PATCH',
		`/api/v1/applications/${application._id}/status`,
		{
			status: 'IN_REVIEW',
			adminNotes: 'مدارک متقاضی دریافت و در حال استعلام بانکی است.',
		},
		{ Cookie: adminCookie },
	)
	assert.equal(updateRes.statusCode, 200)
	assert.equal(updateRes.body.data.status, 'IN_REVIEW')
	assert.equal(
		updateRes.body.data.adminNotes,
		'مدارک متقاضی دریافت و در حال استعلام بانکی است.',
	)

	// Admin updates status to APPROVED
	const approveRes = await request(
		'PATCH',
		`/api/v1/applications/${application._id}/status`,
		{
			status: 'APPROVED',
			adminNotes: 'تسهیلات مورد تایید قرار گرفت.',
		},
		{ Cookie: adminCookie },
	)
	assert.equal(approveRes.statusCode, 200)
	assert.equal(approveRes.body.data.status, 'APPROVED')
})

test('Applications: 5. Applicant self-service: GET /my-applications', async () => {
	const phone = '+989127770002'
	let applicantUser = await UserModel.findOne({ phone })
	if (!applicantUser) {
		applicantUser = await UserModel.create({
			phone,
			name: 'احمد رضایی',
			role: 'APPLICANT',
			status: 'ACTIVE',
		})
		await ApplicationModel.create({
			trackingNumber: 'BRS-1405-22222',
			applicantName: 'احمد رضایی',
			phone,
			status: 'SUBMITTED',
			userId: applicantUser._id,
			ip: '127.0.0.1',
			userAgent: 'test-agent',
		})
	}
	assert.ok(applicantUser)

	// Login applicant via direct phone + code OTP login
	const loginOtp = '55555'
	await redisClient.set(
		`auth:otp:${phone}`,
		JSON.stringify({ code: loginOtp, attempts: 0, createdAt: Date.now() }),
		'EX',
		120,
	)

	const applicantLoginRes = await request('POST', '/api/v1/auth/login/otp', {
		phone,
		code: loginOtp,
	})
	assert.equal(applicantLoginRes.statusCode, 200)

	const setCookie = applicantLoginRes.headers['set-cookie']
	const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie
	const applicantCookie = cookieStr.split(';')[0]

	const myAppsRes = await request(
		'GET',
		'/api/v1/applications/my-applications',
		null,
		{ Cookie: applicantCookie },
	)
	assert.equal(myAppsRes.statusCode, 200)
	assert.ok(Array.isArray(myAppsRes.body.data))
	assert.ok(myAppsRes.body.data.length >= 1)
	assert.equal(myAppsRes.body.data[0].phone, phone)
})

test('Applications: 6. Excel Export (.xlsx) with ONLY Jalali (شمسی) date and NO Gregorian date', async () => {
	const appCount = await ApplicationModel.countDocuments()
	if (appCount === 0) {
		let applicantUser = await UserModel.findOne({ phone: '+989127770002' })
		if (!applicantUser) {
			applicantUser = await UserModel.create({
				phone: '+989127770002',
				name: 'احمد رضایی',
				role: 'APPLICANT',
				status: 'ACTIVE',
			})
		}
		await ApplicationModel.create({
			trackingNumber: 'BRS-1405-33333',
			applicantName: 'احمد رضایی',
			phone: '+989127770002',
			status: 'SUBMITTED',
			userId: applicantUser._id,
			ip: '127.0.0.1',
			userAgent: 'test-agent',
		})
	}

	const exportRes = await request(
		'GET',
		'/api/v1/applications/export/excel',
		null,
		{ Cookie: adminCookie },
		true, // binary download
	)

	assert.equal(exportRes.statusCode, 200)
	assert.equal(
		exportRes.headers['content-type'],
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	)
	assert.ok(exportRes.headers['content-disposition'].includes('attachment'))

	// Parse the downloaded Excel workbook buffer with ExcelJS
	const workbook = new ExcelJS.Workbook()
	await workbook.xlsx.load(exportRes.buffer)

	const worksheet = workbook.getWorksheet(1)
	assert.ok(worksheet, 'Worksheet must exist in workbook')

	// Verify RTL view
	assert.equal(
		worksheet.views[0]?.rightToLeft,
		true,
		'Worksheet view must be RTL',
	)

	// Extract header names
	const headerRow = worksheet.getRow(1)
	const headerValues = []
	headerRow.eachCell((cell) => {
		headerValues.push(cell.value)
	})

	// Expected headers
	assert.ok(
		headerValues.includes('کد پیگیری'),
		'Header must include کد پیگیری',
	)
	assert.ok(
		headerValues.includes('نام متقاضی'),
		'Header must include نام متقاضی',
	)
	assert.ok(
		headerValues.includes('تاریخ ثبت (شمسی)'),
		'Header must include تاریخ ثبت (شمسی)',
	)

	// STRICT USER REQUIREMENT:
	// Verify that NO Gregorian date column exists in the exported Excel
	const hasGregorianColumn = headerValues.some(
		(h) =>
			typeof h === 'string' &&
			(h.includes('میلادی') || h.toLowerCase().includes('gregorian')),
	)
	assert.equal(
		hasGregorianColumn,
		false,
		'Exported Excel must NOT contain a Gregorian date column, per user instruction',
	)

	// Verify data row contains valid Jalali date string
	assert.ok(
		worksheet.rowCount >= 2,
		'Worksheet must have at least one data row',
	)
	const dataRow = worksheet.getRow(2)
	const jalaliCell = dataRow.getCell(9) // 9th column is jalaliDate
	assert.ok(jalaliCell.value, 'Jalali date cell must have a non-empty value')
	assert.ok(
		typeof jalaliCell.value === 'string' &&
			(jalaliCell.value.includes('1405') ||
				jalaliCell.value.includes('۱۴۰۵') ||
				jalaliCell.value.includes('/')),
		'Jalali date cell must contain a formatted Jalali date string',
	)
})

test('Applications: 7. Submitting with non-existent planId returns 404', async () => {
	const phone = '+989127770004'
	await redisClient.del(`app:otp:${phone}`)
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')

	await request('POST', '/api/v1/applications/request-otp', { phone })
	const code = await redisClient.get(`app:otp:${phone}`)
	assert.ok(code)

	const nonExistentPlanId = '507f1f77bcf86cd799439011'
	const submitRes = await request('POST', '/api/v1/applications/submit', {
		phone,
		code,
		applicantName: 'نازنین احمدی',
		planId: nonExistentPlanId,
	})
	assert.equal(submitRes.statusCode, 404)
	assert.equal(submitRes.body.message, 'Leasing plan not found.')

	await redisClient.del(`app:otp:${phone}`)
	await redisClient.del(`app:otp:cooldown:${phone}`)
	await redisClient.del(`app:ratelimit:phone:${phone}`)
	await redisClient.del('app:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('app:ratelimit:ip:127.0.0.1')
})

test('Applications: 8. Regex special characters in search do not crash service', async () => {
	const res = await request(
		'GET',
		'/api/v1/applications?search=' + encodeURIComponent('BRS-(1405['),
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(res.statusCode, 200)
	assert.equal(res.body.success, true)
	assert.ok(Array.isArray(res.body.data))
})

test('Applications: 9. Empty query params on applications list and Excel export succeed (200)', async () => {
	const listRes = await request(
		'GET',
		'/api/v1/applications?planId=&status=&search=&startDate=&endDate=',
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(listRes.statusCode, 200)
	assert.equal(listRes.body.success, true)

	const excelRes = await request(
		'GET',
		'/api/v1/applications/export/excel?planId=&status=&search=&startDate=&endDate=',
		null,
		{ Cookie: adminCookie },
		true,
	)
	assert.equal(excelRes.statusCode, 200)
	assert.ok(excelRes.buffer.length > 0)
})

test('Applications: 10. Public tracking endpoint returns masked data and valid timeline step without auth', async () => {
	const user = await UserModel.create({
		phone: '+989127779999',
		name: 'رضا حسینی پور',
		role: 'APPLICANT',
		status: 'ACTIVE',
	})

	const appDoc = await ApplicationModel.create({
		trackingNumber: 'BRS-1405-99887',
		applicantName: 'رضا حسینی پور',
		phone: '+989127779999',
		nationalId: '0012345678',
		notes: 'درخواست تسهیلات خودرو',
		status: 'SUBMITTED',
		userId: user._id,
		ip: '127.0.0.1',
		userAgent: 'Mozilla/5.0 TestAgent',
	})

	// Valid tracking request (No Cookie / Unauthenticated)
	const trackRes = await request(
		'GET',
		`/api/v1/applications/track/${appDoc.trackingNumber}`,
	)
	assert.equal(trackRes.statusCode, 200)
	assert.equal(trackRes.body.success, true)
	assert.equal(trackRes.body.data.trackingNumber, 'BRS-1405-99887')
	assert.equal(trackRes.body.data.status, 'SUBMITTED')
	assert.equal(trackRes.body.data.timelineStep, 1)
	assert.equal(trackRes.body.data.maskedName, 'ر*** ح*** پ***')
	assert.equal(trackRes.body.data.planTitle, 'General Financing Plan')
	// Verify sensitive fields are omitted
	assert.equal(trackRes.body.data.phone, undefined)
	assert.equal(trackRes.body.data.nationalId, undefined)
	assert.equal(trackRes.body.data.ip, undefined)
	assert.equal(trackRes.body.data.userAgent, undefined)

	// Tracking an application with a linked plan resolves plan title and timeline step
	const testPlan = await PlanModel.create({
		title: 'طرح ویژه تسهیلات شرکتی',
		slug: 'test-app-special-plan',
		subtitle: 'تسهیلات ۳۶ ماهه',
		category: 'WORKING_CAPITAL',
		maxAmountTomans: 500000000,
		maxAmountText: '۵۰۰ میلیون',
		minRepaymentMonths: 12,
		maxRepaymentMonths: 36,
		repaymentText: '۱۲ الی ۳۶',
		acceptanceStatus: 'ACCEPTING',
		acceptanceStatusText: 'فعال',
		priority: 5,
		isActive: true,
	})

	const appWithPlanDoc = await ApplicationModel.create({
		trackingNumber: 'BRS-1405-11223',
		applicantName: 'رضا حسینی پور',
		phone: '+989127779999',
		nationalId: '0012345678',
		status: 'IN_REVIEW',
		planId: testPlan._id,
		userId: user._id,
		ip: '127.0.0.1',
		userAgent: 'Mozilla/5.0 TestAgent',
	})

	const trackPlanRes = await request(
		'GET',
		`/api/v1/applications/track/${appWithPlanDoc.trackingNumber}`,
	)
	assert.equal(trackPlanRes.statusCode, 200)
	assert.equal(trackPlanRes.body.data.timelineStep, 2)
	assert.equal(trackPlanRes.body.data.planTitle, 'طرح ویژه تسهیلات شرکتی')

	await ApplicationModel.deleteOne({ _id: appWithPlanDoc._id })
	await PlanModel.deleteOne({ _id: testPlan._id })

	// Invalid format returns 422 (validation error in BarsamCore)
	const invalidRes = await request('GET', '/api/v1/applications/track/INVALID-123')
	assert.equal(invalidRes.statusCode, 422)

	// Non-existent tracking number returns 404
	const notFoundRes = await request(
		'GET',
		'/api/v1/applications/track/BRS-1405-00000',
	)
	assert.equal(notFoundRes.statusCode, 404)

	// Anti-scraping rate limit enforcement (>30 requests/minute per IP returns 429)
	const ipKey = 'app:track:ratelimit:ip:::ffff:127.0.0.1'
	const ipKeyPlain = 'app:track:ratelimit:ip:127.0.0.1'
	await redisClient.set(ipKey, '30')
	await redisClient.set(ipKeyPlain, '30')

	const rateLimitedRes = await request(
		'GET',
		`/api/v1/applications/track/${appDoc.trackingNumber}`,
	)
	assert.equal(rateLimitedRes.statusCode, 429)

	await redisClient.del(ipKey)
	await redisClient.del(ipKeyPlain)

	await ApplicationModel.deleteOne({ _id: appDoc._id })
	await UserModel.deleteOne({ _id: user._id })
})


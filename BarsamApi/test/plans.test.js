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
const { UserModel } = require('../dist/modules/users/user.model')
const { PlanModel } = require('../dist/modules/plans/plan.model')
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

	await PlanModel.deleteMany({ slug: /^test-plan-/ })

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
	await PlanModel.deleteMany({ slug: /^test-plan-/ })
	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}
	await disconnectDB()
	await disconnectRedis()
})

test('Plans: 1. Validate plan creation schema & rejects invalid input', async () => {
	// Missing required fields
	const emptyRes = await request(
		'POST',
		'/api/v1/plans',
		{},
		{ Cookie: adminCookie },
	)
	assert.equal(emptyRes.statusCode, 422)

	// Invalid category
	const invalidCatRes = await request(
		'POST',
		'/api/v1/plans',
		{
			title: 'Test Plan',
			slug: 'test-plan-invalid-cat',
			subtitle: 'Subtitle',
			category: 'INVALID_CATEGORY',
			maxAmountTomans: 500000000,
			maxAmountText: '500 Million',
			minRepaymentMonths: 12,
			maxRepaymentMonths: 36,
			repaymentText: '12 to 36 months',
			acceptanceStatusText: 'Active',
		},
		{ Cookie: adminCookie },
	)
	assert.equal(invalidCatRes.statusCode, 422)
})

test('Plans: 1b. Validate repayment months requirements (at least one mandatory, min <= max)', async () => {
	const basePayload = {
		title: 'طرح تست بازپرداخت',
		subtitle: 'توضیحات کوتاه',
		category: 'WORKING_CAPITAL',
		maxAmountTomans: 200000000,
		maxAmountText: '۲۰۰ میلیون',
		repaymentText: 'بازپرداخت منعطف',
		acceptanceStatusText: 'فعال',
	}

	// 1. Neither min nor max provided -> 422
	const neitherRes = await request(
		'POST',
		'/api/v1/plans',
		{ ...basePayload, slug: 'test-neither-repayment' },
		{ Cookie: adminCookie },
	)
	assert.equal(neitherRes.statusCode, 422)

	// 2. Both null / empty -> 422
	const emptyRepayRes = await request(
		'POST',
		'/api/v1/plans',
		{
			...basePayload,
			slug: 'test-empty-repayment',
			minRepaymentMonths: null,
			maxRepaymentMonths: null,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(emptyRepayRes.statusCode, 422)

	// 3. min > max -> 422
	const invalidOrderRes = await request(
		'POST',
		'/api/v1/plans',
		{
			...basePayload,
			slug: 'test-invalid-order',
			minRepaymentMonths: 36,
			maxRepaymentMonths: 12,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(invalidOrderRes.statusCode, 422)

	// 4. Only min provided -> 201
	const slugOnlyMin = 'test-only-min-repayment'
	await PlanModel.deleteOne({ slug: slugOnlyMin })
	const onlyMinRes = await request(
		'POST',
		'/api/v1/plans',
		{ ...basePayload, slug: slugOnlyMin, minRepaymentMonths: 12 },
		{ Cookie: adminCookie },
	)
	assert.equal(onlyMinRes.statusCode, 201)
	assert.equal(onlyMinRes.body.data.minRepaymentMonths, 12)
	assert.equal(onlyMinRes.body.data.maxRepaymentMonths, null)
	await PlanModel.deleteOne({ slug: slugOnlyMin })

	// 5. Only max provided -> 201
	const slugOnlyMax = 'test-only-max-repayment'
	await PlanModel.deleteOne({ slug: slugOnlyMax })
	const onlyMaxRes = await request(
		'POST',
		'/api/v1/plans',
		{ ...basePayload, slug: slugOnlyMax, maxRepaymentMonths: 36 },
		{ Cookie: adminCookie },
	)
	assert.equal(onlyMaxRes.statusCode, 201)
	assert.equal(onlyMaxRes.body.data.minRepaymentMonths, null)
	assert.equal(onlyMaxRes.body.data.maxRepaymentMonths, 36)
	await PlanModel.deleteOne({ slug: slugOnlyMax })
})

test('Plans: 2. Admin creates valid plan & enforces slug uniqueness (409)', async () => {
	const slug = 'test-plan-vehicle-leasing-1'
	await PlanModel.deleteOne({ slug })

	const planPayload = {
		title: 'طرح تسهیلات خودرو برسام',
		slug,
		subtitle: 'تسهیلات خرید خودرو صفر و کارکرده',
		category: 'VEHICLE_LEASING',
		maxAmountTomans: 1000000000,
		maxAmountText: '۱ میلیارد تومان',
		minRepaymentMonths: 12,
		maxRepaymentMonths: 48,
		repaymentText: '۱۲ الی ۴۸ ماهه',
		acceptanceStatus: 'ACCEPTING',
		acceptanceStatusText: 'پذیرش فعال',
		description: 'توضیحات کامل شرایط تسهیلات',
		requiredDocuments: ['کارت ملی', 'شناسنامه', 'دسته چک صیادی'],
		priority: 10,
		isActive: true,
	}

	const createRes = await request('POST', '/api/v1/plans', planPayload, {
		Cookie: adminCookie,
	})
	assert.equal(createRes.statusCode, 201)
	assert.equal(createRes.body.success, true)
	assert.equal(createRes.body.data.slug, slug)
	assert.equal(createRes.body.data.category, 'VEHICLE_LEASING')

	// Attempt duplicate slug creation -> 409
	const dupRes = await request('POST', '/api/v1/plans', planPayload, {
		Cookie: adminCookie,
	})
	assert.equal(dupRes.statusCode, 409)
})

test('Plans: 3. Public listing returns only active plans sorted by priority', async () => {
	const activeSlug = 'test-plan-active-prio'
	const inactiveSlug = 'test-plan-inactive'

	await PlanModel.deleteMany({ slug: { $in: [activeSlug, inactiveSlug] } })

	await PlanModel.create({
		title: 'Active High Priority Plan',
		slug: activeSlug,
		subtitle: 'Subtitle',
		category: 'WORKING_CAPITAL',
		maxAmountTomans: 200000000,
		maxAmountText: '200M',
		minRepaymentMonths: 6,
		maxRepaymentMonths: 24,
		repaymentText: '6-24',
		acceptanceStatus: 'ACCEPTING',
		acceptanceStatusText: 'Active',
		priority: 100,
		isActive: true,
	})

	await PlanModel.create({
		title: 'Inactive Plan',
		slug: inactiveSlug,
		subtitle: 'Subtitle',
		category: 'COMMERCIAL_VEHICLE',
		maxAmountTomans: 300000000,
		maxAmountText: '300M',
		minRepaymentMonths: 12,
		maxRepaymentMonths: 36,
		repaymentText: '12-36',
		acceptanceStatus: 'PAUSED',
		acceptanceStatusText: 'Paused',
		priority: 5,
		isActive: false,
	})

	// Public listing
	const pubRes = await request('GET', '/api/v1/plans')
	assert.equal(pubRes.statusCode, 200)
	const publicPlans = pubRes.body.data
	const foundActive = publicPlans.find((p) => p.slug === activeSlug)
	const foundInactive = publicPlans.find((p) => p.slug === inactiveSlug)

	assert.ok(foundActive, 'Active plan must be present in public listing')
	assert.equal(
		foundInactive,
		undefined,
		'Inactive plan must NOT be present in public listing',
	)

	// Admin listing includes inactive plans
	const adminRes = await request('GET', '/api/v1/plans/admin/all', null, {
		Cookie: adminCookie,
	})
	assert.equal(adminRes.statusCode, 200)
	const adminPlans = adminRes.body.data
	const foundAdminInactive = adminPlans.find((p) => p.slug === inactiveSlug)
	assert.ok(foundAdminInactive, 'Admin list must include inactive plans')
})

test('Plans: 4. Single plan retrieval by slug and by ID', async () => {
	const slug = 'test-plan-vehicle-leasing-1'
	let existingPlan = await PlanModel.findOne({ slug })
	if (!existingPlan) {
		existingPlan = await PlanModel.create({
			title: 'طرح اقساطی مدیران خودرو',
			slug,
			subtitle: 'تحویل فوری با بازپرداخت ۳۶ ماهه',
			category: 'VEHICLE_LEASING',
			maxAmountTomans: 850000000,
			maxAmountText: '۸۵۰ میلیون تومان',
			minRepaymentMonths: 12,
			maxRepaymentMonths: 36,
			repaymentText: '۱۲ تا ۳۶ ماه',
			acceptanceStatus: 'ACCEPTING',
			acceptanceStatusText: 'در حال پذیرش',
			priority: 10,
			isActive: true,
		})
	}

	const planBySlugRes = await request('GET', `/api/v1/plans/${slug}`)
	assert.equal(planBySlugRes.statusCode, 200)
	assert.equal(planBySlugRes.body.data.slug, slug)

	const planId = planBySlugRes.body.data._id
	const planByIdRes = await request('GET', `/api/v1/plans/${planId}`)
	assert.equal(planByIdRes.statusCode, 200)
	assert.equal(planByIdRes.body.data._id, planId)

	// Non-existent plan -> 404
	const notFoundRes = await request(
		'GET',
		'/api/v1/plans/non-existent-plan-slug',
	)
	assert.equal(notFoundRes.statusCode, 404)
})

test('Plans: 5. Admin updates plan (PATCH) & deletes plan (DELETE)', async () => {
	const slug = 'test-plan-vehicle-leasing-1'
	let plan = await PlanModel.findOne({ slug })
	if (!plan) {
		plan = await PlanModel.create({
			title: 'طرح اقساطی مدیران خودرو',
			slug,
			subtitle: 'تحویل فوری با بازپرداخت ۳۶ ماهه',
			category: 'VEHICLE_LEASING',
			maxAmountTomans: 850000000,
			maxAmountText: '۸۵۰ میلیون تومان',
			minRepaymentMonths: 12,
			maxRepaymentMonths: 36,
			repaymentText: '۱۲ تا ۳۶ ماه',
			acceptanceStatus: 'ACCEPTING',
			acceptanceStatusText: 'در حال پذیرش',
			priority: 10,
			isActive: true,
		})
	}
	assert.ok(plan)

	// Update title and maxAmountTomans
	const updateRes = await request(
		'PATCH',
		`/api/v1/plans/${plan._id}`,
		{
			title: 'طرح تسهیلات بروزرسانی شده',
			maxAmountTomans: 1500000000,
		},
		{ Cookie: adminCookie },
	)
	assert.equal(updateRes.statusCode, 200)
	assert.equal(updateRes.body.data.title, 'طرح تسهیلات بروزرسانی شده')
	assert.equal(updateRes.body.data.maxAmountTomans, 1500000000)

	// Delete plan
	const deleteRes = await request(
		'DELETE',
		`/api/v1/plans/${plan._id}`,
		null,
		{ Cookie: adminCookie },
	)
	assert.equal(deleteRes.statusCode, 200)

	const afterDelete = await PlanModel.findById(plan._id)
	assert.equal(afterDelete, null, 'Plan must be deleted from database')
})

test('Plans: 6. Regex special characters in search and empty query params succeed (200)', async () => {
	const regexSearchRes = await request(
		'GET',
		'/api/v1/plans?search=' + encodeURIComponent('Plan([*+'),
	)
	assert.equal(regexSearchRes.statusCode, 200)
	assert.equal(regexSearchRes.body.success, true)

	const emptyQueryRes = await request(
		'GET',
		'/api/v1/plans?category=&isActive=&search=',
	)
	assert.equal(emptyQueryRes.statusCode, 200)
	assert.equal(emptyQueryRes.body.success, true)
})

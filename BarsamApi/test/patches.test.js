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
const { UserModel } = require('../dist/modules/users/user.model')
const { SessionModel } = require('../dist/modules/auth/auth.model')
const { SmsLogModel } = require('../dist/modules/sms/sms.model')
const { authService } = require('../dist/modules/auth/auth.service')
const { userService } = require('../dist/modules/users/user.service')
const { adminService } = require('../dist/modules/admin/admin.service')
const { smsService } = require('../dist/modules/sms/sms.service')
const { seedAdmin } = require('../dist/common/seeding/adminSeeding')
const bcrypt = require('bcrypt')
const app = require('../dist/app').default

let server
let baseUrl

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

	const ipKeys = await redisClient.keys('auth:otp:ratelimit:*')
	if (ipKeys.length > 0) {
		await Promise.all(ipKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')

	await new Promise((resolve) => {
		server = app.listen(0, () => {
			const port = server.address().port
			baseUrl = `http://127.0.0.1:${port}`
			resolve()
		})
	})
})

test.beforeEach(async () => {
	const ipKeys = await redisClient.keys('auth:otp:ratelimit:*')
	if (ipKeys.length > 0) {
		await Promise.all(ipKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')
})

test.after(async () => {
	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}
	const ipKeys = await redisClient.keys('auth:otp:ratelimit:*')
	if (ipKeys.length > 0) {
		await Promise.all(ipKeys.map((k) => redisClient.del(k)))
	}
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')
	await disconnectDB()
	await disconnectRedis()
})

test('Patch 1: sendOtp records SmsLogModel entry in development mode without bypass', async () => {
	const phone = '+989128887766'
	await redisClient.del(`auth:otp:${phone}`)
	await redisClient.del(`auth:otp:cooldown:${phone}`)
	await redisClient.del(`auth:otp:ratelimit:phone:${phone}`)
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')
	await SmsLogModel.deleteMany({ mobile: phone })

	const res = await request('POST', '/api/v1/auth/otp/send', { phone })
	assert.equal(res.statusCode, 200)

	const smsLog = await SmsLogModel.findOne({ mobile: phone })
	assert.ok(smsLog, 'SmsLog entry must be created when sendOtp is called')
	assert.equal(smsLog.status, 'SENT')
	assert.equal(smsLog.provider, 'SMS_IR')
	assert.equal(
		smsLog.parameters[0].value,
		'***',
		'OTP code parameter must be masked',
	)
})

test('Patch 1: Session auto-healing updates session via atomic updateOne without doc.save()', async () => {
	const dummySessionId = 'test_patch_session_123'
	const dummyUserId = '507f1f77bcf86cd799439011'
	await SessionModel.deleteOne({ _id: dummySessionId })

	await SessionModel.create({
		_id: dummySessionId,
		session: {
			userId: dummyUserId,
			userAgent: 'node',
			ip: '127.0.0.1',
			createdAt: Date.now(),
		},
		expires: new Date(Date.now() + 60000),
	})

	const validUa = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
	const sessions = await authService.getUserSessions(
		dummyUserId,
		dummySessionId,
		validUa,
	)

	const currentSession = sessions.find((s) => s.sessionId === dummySessionId)
	assert.ok(currentSession, 'Current session must be returned')
	assert.equal(currentSession.userAgent, validUa)

	const updatedDbSession = await SessionModel.findById(dummySessionId)
	assert.equal(
		updatedDbSession.session.userAgent,
		validUa,
		'Database session must be updated to new UA',
	)

	await SessionModel.deleteOne({ _id: dummySessionId })
})

test('Patch 2: updateProfile uses declarative cleanPayload to update only provided fields', async () => {
	const phone = '+989127778899'
	await UserModel.deleteOne({ phone })

	const user = await UserModel.create({
		phone,
		name: 'Original Name',
		role: 'CUSTOMER',
		status: 'ACTIVE',
	})

	const updated = await userService.updateProfile(user._id.toString(), {
		name: 'Patched Name',
		gender: 'FEMALE',
	})

	assert.equal(updated.name, 'Patched Name')
	assert.equal(updated.gender, 'FEMALE')
	assert.equal(updated.email, null)

	await UserModel.deleteOne({ _id: user._id })
})

test('Patch 5: updateUserStatusValidator validates id and status properly', async () => {
	// 1. Login as Super Admin
	const loginRes = await request('POST', '/api/v1/auth/login/password', {
		phone: process.env.ADMIN_DEFAULT_PHONE || '+989120000000',
		password: process.env.ADMIN_DEFAULT_PASSWORD || 'AdminPass@2026!',
	})
	assert.equal(loginRes.statusCode, 200)

	const setCookie = loginRes.headers['set-cookie']
	assert.ok(setCookie, 'Admin session cookie must be present')
	const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie
	const adminCookie = cookieStr.split(';')[0]

	// 2. Invalid MongoId -> 422
	const invalidIdRes = await request(
		'PATCH',
		'/api/v1/users/not-valid-id/status',
		{ status: 'ACTIVE' },
		{ Cookie: adminCookie },
	)
	assert.equal(invalidIdRes.statusCode, 422)

	// 3. Invalid status enum -> 422
	const invalidStatusRes = await request(
		'PATCH',
		'/api/v1/users/507f1f77bcf86cd799439011/status',
		{ status: 'INVALID_STATUS' },
		{ Cookie: adminCookie },
	)
	assert.equal(invalidStatusRes.statusCode, 422)

	// 4. Missing status field -> 422
	const missingStatusRes = await request(
		'PATCH',
		'/api/v1/users/507f1f77bcf86cd799439011/status',
		{},
		{ Cookie: adminCookie },
	)
	assert.equal(missingStatusRes.statusCode, 422)

	// 5. Valid status update -> 200
	const targetPhone = '+989126665544'
	await UserModel.deleteOne({ phone: targetPhone })
	const targetUser = await UserModel.create({
		phone: targetPhone,
		name: 'Target Customer',
		role: 'CUSTOMER',
		status: 'ACTIVE',
	})

	const patchRes = await request(
		'PATCH',
		`/api/v1/users/${targetUser._id}/status`,
		{ status: 'BANNED' },
		{ Cookie: adminCookie },
	)
	assert.equal(patchRes.statusCode, 200)
	assert.equal(patchRes.body.data.status, 'BANNED')

	const reloadedUser = await UserModel.findById(targetUser._id)
	assert.equal(reloadedUser.status, 'BANNED')

	await UserModel.deleteOne({ _id: targetUser._id })
})

test('Patch 3: resetAdminPassword executes updateOne with runValidators: true and resets password', async () => {
	const adminPhone = '+989129990011'
	await UserModel.deleteOne({ phone: adminPhone })

	const initialHash = await bcrypt.hash('OldAdminPass@2026!', 10)
	const adminUser = await UserModel.create({
		phone: adminPhone,
		name: 'Patch Admin',
		role: 'ADMIN',
		status: 'ACTIVE',
		passwordHash: initialHash,
	})

	const preAuthToken = 'patch_test_preauth_token_admin_reset'
	const preAuthKey = `auth:preauth:${preAuthToken}`
	await redisClient.set(
		preAuthKey,
		JSON.stringify({
			userId: adminUser._id.toString(),
			phone: adminPhone,
			stage: 'FORGOT_PASSWORD',
			createdAt: Date.now(),
		}),
		'EX',
		300,
	)

	const newPassword = 'NewAdminPass@2026!'
	const result = await adminService.resetAdminPassword({
		preAuthToken,
		password: newPassword,
	})
	assert.ok(result.message)

	const reloadedAdmin = await UserModel.findById(adminUser._id)
	const isMatch = await bcrypt.compare(
		newPassword,
		reloadedAdmin.passwordHash,
	)
	assert.ok(isMatch, 'Password hash in DB must match new password')

	const burnedToken = await redisClient.get(preAuthKey)
	assert.equal(burnedToken, null, 'PreAuthToken must be burned')

	await UserModel.deleteOne({ _id: adminUser._id })
})

test('Patch 4: sendSingleSms executes findByIdAndUpdate with runValidators: true', async () => {
	const testMobile = '+989124443322'
	await SmsLogModel.deleteMany({ mobile: testMobile })

	const smsLog = await smsService.sendSingleSms({
		provider: 'SMS_IR',
		mobile: testMobile,
		templateId: 100000,
		parameters: [{ name: 'Code', value: '54321' }],
	})

	assert.ok(smsLog)
	assert.equal(smsLog.status, 'SENT')

	const dbLog = await SmsLogModel.findById(smsLog._id)
	assert.ok(dbLog)
	assert.equal(dbLog.status, 'SENT')
	assert.ok(typeof dbLog.executionTimeMs === 'number')

	await SmsLogModel.deleteMany({ mobile: testMobile })
})

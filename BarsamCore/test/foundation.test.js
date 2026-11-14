const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const dotenv = require('dotenv')

dotenv.config()

// Import compiled dist modules
const { connectDB, disconnectDB } = require('../dist/common/config/db')
const {
	redisClient,
	connectRedis,
	disconnectRedis,
} = require('../dist/common/config/redis')
const { seedAdmin } = require('../dist/common/seeding/adminSeeding')
const { UserModel } = require('../dist/modules/users/user.model')
const { smsService } = require('../dist/modules/sms/sms.service')
const { SmsLogModel } = require('../dist/modules/sms/sms.model')
const { mediaService } = require('../dist/modules/media/media.service')
const app = require('../dist/app').default

let server
let baseUrl

// Helper for making HTTP requests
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

	// Start server on an ephemeral port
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

test('1. Health Check Endpoint', async () => {
	const res = await request('GET', '/health')
	assert.equal(res.statusCode, 200)
	assert.equal(res.body.success, true)
	assert.equal(res.body.data.status, 'ok')
	assert.ok(typeof res.body.data.uptime === 'number')
})

test('2. Super Admin Seeding in Database', async () => {
	const admin = await UserModel.findOne({ role: 'ADMIN' })
	assert.ok(admin, 'Admin should exist in database')
	assert.equal(admin.role, 'ADMIN')
	assert.equal(admin.status, 'ACTIVE')
	assert.ok(admin.passwordHash, 'Admin should have hashed password')
})

test('3. Applicant Role Support in UserModel', async () => {
	const applicantPhone = '+989129999999'
	await UserModel.deleteOne({ phone: applicantPhone })

	const applicant = await UserModel.create({
		phone: applicantPhone,
		name: 'Applicant Test User',
		role: 'APPLICANT',
		status: 'ACTIVE',
	})

	assert.equal(applicant.role, 'APPLICANT')
	assert.equal(applicant.name, 'Applicant Test User')

	const fetched = await UserModel.findById(applicant._id)
	assert.equal(fetched.role, 'APPLICANT')

	await UserModel.deleteOne({ _id: applicant._id })
})

test('4. Auth OTP Flow: Send, Cooldown, Verify & Burn in Redis', async () => {
	const testPhone = '+989123456789'

	// Clean any previous test data in Redis
	await redisClient.del(`auth:otp:${testPhone}`)
	await redisClient.del(`auth:otp:cooldown:${testPhone}`)
	await redisClient.del(`auth:otp:ratelimit:phone:${testPhone}`)
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')

	// A. Send OTP with invalid phone format -> 422
	const invalidRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: '09123456789',
	})
	assert.equal(invalidRes.statusCode, 422)

	// B. Send OTP with valid E.164 phone -> 200
	const sendRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: testPhone,
	})
	assert.equal(sendRes.statusCode, 200)
	assert.equal(sendRes.body.success, true)
	assert.equal(sendRes.body.data.message, 'OTP sent successfully.')

	// C. Immediate re-send -> 429 Cooldown
	const cooldownRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: testPhone,
	})
	assert.equal(cooldownRes.statusCode, 429)

	// D. Read generated OTP from Redis
	const redisDataRaw = await redisClient.get(`auth:otp:${testPhone}`)
	assert.ok(redisDataRaw, 'OTP data must be in Redis')
	const otpData = JSON.parse(redisDataRaw)
	assert.ok(otpData.code, 'OTP code must exist')
	assert.equal(otpData.code.length, 5)

	// E. Verify OTP with wrong code -> 400
	const wrongVerifyRes = await request('POST', '/api/v1/auth/otp/verify', {
		phone: testPhone,
		code: '00000',
	})
	assert.equal(wrongVerifyRes.statusCode, 400)

	// F. Verify OTP with correct code -> 200, returns preAuthToken
	const correctVerifyRes = await request('POST', '/api/v1/auth/otp/verify', {
		phone: testPhone,
		code: otpData.code,
	})
	assert.equal(correctVerifyRes.statusCode, 200)
	assert.equal(correctVerifyRes.body.success, true)
	assert.ok(
		correctVerifyRes.body.data.preAuthToken,
		'preAuthToken must be returned',
	)

	// G. Verify OTP was burned in Redis
	const postVerifyRedis = await redisClient.get(`auth:otp:${testPhone}`)
	assert.equal(postVerifyRedis, null, 'OTP must be burned after verification')

	// Clean up
	await redisClient.del(`auth:otp:cooldown:${testPhone}`)
	await redisClient.del(`auth:otp:ratelimit:phone:${testPhone}`)
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')
})

test('5. In-Memory SMS Service Integration', async () => {
	const mobile = '+989128888888'
	const log = await smsService.sendSingleSms({
		provider: 'SMS_IR',
		mobile,
		templateId: 100000,
		parameters: [{ name: 'Code', value: '12345' }],
	})

	assert.ok(log, 'SMS log should be returned')
	assert.equal(log.status, 'SENT')
	assert.equal(log.mobile, mobile)
	// Ensure OTP code was masked
	assert.equal(log.parameters[0].value, '***')

	// Verify persistence in MongoDB
	const persisted = await SmsLogModel.findById(log._id)
	assert.ok(persisted, 'SmsLog must be in MongoDB')
	assert.equal(persisted.status, 'SENT')
	assert.equal(persisted.parameters[0].value, '***')

	await SmsLogModel.deleteOne({ _id: log._id })
})

test('6. MinIO Media Service & Presigned URLs', async () => {
	// A. Ensure bucket creates the barsam bucket
	await mediaService.ensureBucket()

	// B. Generate Presigned Upload URL
	const uploadDto = {
		fileName: 'sample-article.png',
		fileType: 'image/png',
		fileSize: 2048,
		folder: 'articles',
	}

	const presignedUpload =
		await mediaService.generatePresignedUploadUrl(uploadDto)
	assert.ok(presignedUpload.uploadUrl, 'uploadUrl must be present')
	assert.ok(presignedUpload.fileUrl, 'fileUrl must be present')
	assert.ok(presignedUpload.key, 'key must be present')
	assert.ok(presignedUpload.key.startsWith('articles/'))
	assert.equal(presignedUpload.bucket, 'barsam')

	// C. Generate Presigned Download URL
	const presignedDownload = await mediaService.generatePresignedDownloadUrl(
		presignedUpload.key,
	)
	assert.ok(presignedDownload.downloadUrl, 'downloadUrl must be present')
	assert.equal(presignedDownload.key, presignedUpload.key)
})

test('7. Route Protection: requireAuth Middleware', async () => {
	// A. Profile route without session -> 401
	const profileRes = await request('GET', '/api/v1/users/me')
	assert.equal(profileRes.statusCode, 401)

	// B. Admin users list route without session -> 401
	const usersRes = await request('GET', '/api/v1/users')
	assert.equal(usersRes.statusCode, 401)

	// C. SMS logs route without session -> 401
	const smsLogsRes = await request('GET', '/api/v1/sms/logs')
	assert.equal(smsLogsRes.statusCode, 401)

	// D. Media upload presigned URL without session -> 401
	const mediaRes = await request('POST', '/api/v1/media/presigned-url', {
		fileName: 'test.png',
		fileType: 'image/png',
		fileSize: 1024,
	})
	assert.equal(mediaRes.statusCode, 401)
})

test('8. 404 Route Handling', async () => {
	const res = await request('GET', '/api/v1/non-existent-route')
	assert.equal(res.statusCode, 404)
	assert.ok(res.body.message.includes('not found'))
})

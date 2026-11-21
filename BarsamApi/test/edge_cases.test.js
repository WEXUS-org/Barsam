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
const { mediaService } = require('../dist/modules/media/media.service')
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

test('Edge Case 1: OTP with empty / invalid payload', async () => {
	const emptyRes = await request('POST', '/api/v1/auth/otp/send', {})
	assert.equal(emptyRes.statusCode, 422)

	const nullPhoneRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: null,
	})
	assert.equal(nullPhoneRes.statusCode, 422)

	const nonIranRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: '+14155552671',
	})
	assert.equal(nonIranRes.statusCode, 422)
})

test('Edge Case 2: Verify OTP with malformed code length', async () => {
	const shortCodeRes = await request('POST', '/api/v1/auth/otp/verify', {
		phone: '+989123456789',
		code: '123',
	})
	assert.equal(shortCodeRes.statusCode, 422)

	const longCodeRes = await request('POST', '/api/v1/auth/otp/verify', {
		phone: '+989123456789',
		code: '1234567',
	})
	assert.equal(longCodeRes.statusCode, 422)

	const nonNumericCodeRes = await request('POST', '/api/v1/auth/otp/verify', {
		phone: '+989123456789',
		code: 'abcde',
	})
	assert.equal(nonNumericCodeRes.statusCode, 422)
})

test('Edge Case 3: Media upload validator rejects oversized file or invalid mime type', async () => {
	// A. Invalid mime type
	await assert.rejects(async () => {
		await mediaService.generatePresignedUploadUrl({
			fileName: 'script.sh',
			fileType: 'application/x-sh',
			fileSize: 100,
		})
	}, /Invalid file type/)

	// B. Negative or zero file size
	await assert.rejects(async () => {
		await mediaService.generatePresignedUploadUrl({
			fileName: 'pic.jpg',
			fileType: 'image/jpeg',
			fileSize: 0,
		})
	}, /File size.*exceeds/)

	// C. Excessively large file (>10MB)
	await assert.rejects(async () => {
		await mediaService.generatePresignedUploadUrl({
			fileName: 'large.png',
			fileType: 'image/png',
			fileSize: 15 * 1024 * 1024,
		})
	}, /File size.*exceeds/)
})

test('Edge Case 4: Full login flow and Session Cookie Authentication', async () => {
	const userPhone = '+989121112233'
	await UserModel.deleteOne({ phone: userPhone })
	await redisClient.del(`auth:otp:${userPhone}`)
	await redisClient.del(`auth:otp:cooldown:${userPhone}`)
	await redisClient.del(`auth:otp:ratelimit:phone:${userPhone}`)
	await redisClient.del('auth:otp:ratelimit:ip:::ffff:127.0.0.1')
	await redisClient.del('auth:otp:ratelimit:ip:127.0.0.1')

	// Send OTP
	const sendRes = await request('POST', '/api/v1/auth/otp/send', {
		phone: userPhone,
	})
	assert.equal(sendRes.statusCode, 200)

	// Get OTP from Redis
	const otpRaw = await redisClient.get(`auth:otp:${userPhone}`)
	const { code } = JSON.parse(otpRaw)

	// Login with OTP
	const loginRes = await request('POST', '/api/v1/auth/login/otp', {
		phone: userPhone,
		code,
	})
	assert.equal(loginRes.statusCode, 200)
	assert.ok(loginRes.body.data.user, 'User should be returned on login')
	assert.equal(loginRes.body.data.user.role, 'CUSTOMER')

	// Extract session cookie from Set-Cookie header
	const setCookie = loginRes.headers['set-cookie']
	assert.ok(setCookie, 'Session cookie must be set')
	const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie
	const sessionCookie = cookieStr.split(';')[0]

	// Use session cookie to access /api/v1/users/me
	const meRes = await request('GET', '/api/v1/users/me', null, {
		Cookie: sessionCookie,
	})
	assert.equal(meRes.statusCode, 200)
	assert.equal(meRes.body.data.phone, userPhone)

	// Logout
	const logoutRes = await request('POST', '/api/v1/auth/logout', null, {
		Cookie: sessionCookie,
	})
	assert.equal(logoutRes.statusCode, 200)

	// After logout, accessing /api/v1/users/me with that cookie must fail with 401
	const postLogoutRes = await request('GET', '/api/v1/users/me', null, {
		Cookie: sessionCookie,
	})
	assert.equal(postLogoutRes.statusCode, 401)

	// Cleanup
	await UserModel.deleteOne({ phone: userPhone })
})

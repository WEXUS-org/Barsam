/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	images: {
		remotePatterns: [
			{
				protocol: 'http',
				hostname: 'localhost',
			},
			{
				protocol: 'http',
				hostname: '127.0.0.1',
			},
			{
				protocol: 'https',
				hostname: '**',
			},
		],
	},
	async headers() {
		const isAdmin = process.env.IS_ADMIN === 'true'
		const headersList = [
			{
				key: 'X-Content-Type-Options',
				value: 'nosniff',
			},
			{
				key: 'X-Frame-Options',
				value: 'DENY',
			},
			{
				key: 'Referrer-Policy',
				value: 'strict-origin-when-cross-origin',
			},
		]

		if (isAdmin) {
			headersList.push({
				key: 'X-Robots-Tag',
				value: 'noindex, nofollow, noarchive, nosnippet',
			})
		}

		return [
			{
				source: '/:path*',
				headers: headersList,
			},
		]
	},
}

export default nextConfig

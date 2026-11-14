import { NextResponse, type NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
	const response = NextResponse.next()
	const isAdmin = process.env.IS_ADMIN === 'true'

	// Force strict robots quarantine headers for admin consoles
	if (isAdmin) {
		response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet')
	}

	const sessionCookieName = process.env.SESSION_COOKIE_NAME || 'barsam_session'
	const sessionToken = request.cookies.get(sessionCookieName)?.value
	const isAuthRoute = request.nextUrl.pathname.startsWith('/login')
	const isPublicAsset =
		request.nextUrl.pathname.startsWith('/_next') ||
		request.nextUrl.pathname.startsWith('/favicon.ico') ||
		request.nextUrl.pathname.includes('.')

	if (isPublicAsset) {
		return response
	}

	// Guard private admin routes if configured as admin
	if (isAdmin && !sessionToken && !isAuthRoute) {
		const loginUrl = new URL('/login', request.url)
		loginUrl.searchParams.set('from', request.nextUrl.pathname)
		return NextResponse.redirect(loginUrl)
	}

	// Redirect authenticated users trying to access login back to dashboard
	if (isAdmin && sessionToken && isAuthRoute) {
		return NextResponse.redirect(new URL('/', request.url))
	}

	return response
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}

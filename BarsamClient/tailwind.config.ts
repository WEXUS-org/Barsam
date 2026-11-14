import type { Config } from 'tailwindcss'

const config: Config = {
	content: [
		'./src/pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/components/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/app/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		extend: {
			colors: {
				surface: '#FFFFFF',
				'surface-dim': '#E2E8F0',
				'surface-bright': '#F8FAFC',
				'surface-container-low': '#F4F5F7',
				'surface-container': '#EBEEF2',
				'surface-container-high': '#E2E8F0',
				primary: '#0B132B',
				'on-primary': '#FFFFFF',
				'primary-container': '#0B132B',
				secondary: '#C59B27',
				'secondary-container': '#FBF5E6',
				tertiary: '#10B981',
				'tertiary-container': '#ECFDF5',
				'on-tertiary-container': '#047857',
				danger: '#EF4444',
				background: '#F4F5F7',
				canvas: '#F4F5F7',
				'text-muted': '#64748B',
				'on-surface': '#0B132B',
				'on-surface-variant': '#475569',
				outline: '#94A3B8',
				'outline-variant': '#E2E8F0',
			},
			fontFamily: {
				sans: ['var(--font-vazirmatn)', 'system-ui', 'sans-serif'],
			},
			borderRadius: {
				DEFAULT: '1rem',
				lg: '2rem',
				xl: '2.5rem',
				'2xl': '1.75rem',
				'3xl': '2rem',
				full: '9999px',
			},
			spacing: {
				container: '1120px',
				margin: '1.5rem',
			},
			keyframes: {
				shake: {
					'0%, 100%': { transform: 'translateX(0)' },
					'20%, 60%': { transform: 'translateX(-4px)' },
					'40%, 80%': { transform: 'translateX(4px)' },
				},
			},
			animation: {
				shake: 'shake 0.35s ease-in-out',
			},
		},
	},
	plugins: [],
}

export default config

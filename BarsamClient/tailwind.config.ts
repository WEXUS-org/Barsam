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
				'surface-dim': '#F1F5F9',
				'surface-bright': '#FFFFFF',
				'surface-container-low': '#F8FAFC',
				'surface-container': '#F1F5F9',
				'surface-container-high': '#E2E8F0',
				primary: '#0B132B',
				'on-primary': '#FFFFFF',
				'primary-container': '#0B132B',
				secondary: '#D4AF37',
				'secondary-hover': '#C49F27',
				'secondary-container': '#FDFBF5',
				tertiary: '#10B981',
				'tertiary-container': '#ECFDF5',
				'on-tertiary-container': '#047857',
				danger: '#EF4444',
				background: '#FFFFFF',
				canvas: '#FFFFFF',
				'text-muted': '#5A6A80',
				'on-surface': '#0B132B',
				'on-surface-variant': '#334155',
				outline: '#94A3B8',
				'outline-variant': '#E8EEF5',
			},
			fontFamily: {
				sans: ['var(--font-vazirmatn)', 'system-ui', 'sans-serif'],
			},
			boxShadow: {
				crystal:
					'0 10px 30px -10px rgba(11, 19, 43, 0.05), inset 0 1px 1px 0 rgba(255, 255, 255, 0.9)',
				'crystal-hover':
					'0 20px 40px -15px rgba(212, 175, 55, 0.18), 0 4px 16px -4px rgba(11, 19, 43, 0.04)',
				'crystal-lg':
					'0 25px 50px -12px rgba(11, 19, 43, 0.08), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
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

/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		'./pages/**/*.{js,ts,jsx,tsx}',
		'./components/**/*.{js,ts,jsx,tsx}',
		'./context/**/*.{js,ts,jsx,tsx}',
	],
	theme: {
		extend: {
			screens: {
				tall: { raw: '(min-height: 700px)' },
			},
			fontFamily: {
				serif: 'Nunito, sans-serif',
				body: "'Nunito Sans', sans-serif",
			},
			colors: {
				orange: {
					75: '#fff0db',
					150: '#f8e6cd',
					175: '#ebd8bf',
				},
				theme: {
					button: {
						bg: {
							active: 'rgba(0,0,0,0.05)',
						},
					},
					dark: '#0e1428',
				},
			},
			animation: {
				moveUpSlight: 'moveUpSlight 0.1s ease-out forwards',
			},
			keyframes: {
				moveUpSlight: {
					'0%': {
						transform: 'translateY(4px)',
						opacity: '0',
					},
					'100%': {
						transform: 'translateY(0)',
						opacity: '1',
					},
				},
			},
		},
	},
	plugins: [],
}

import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = [
	...nextCoreWebVitals,
	{
		ignores: ['.next/**', 'out/**', 'public/**', 'next-env.d.ts'],
	},
]

export default eslintConfig

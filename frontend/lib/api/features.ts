import { apiFetch } from './api-fetch'

export type Features = { password_reset: boolean }

let request: Promise<Features> | null = null

// Fetched once per page load and shared.
export const getFeatures = (): Promise<Features> => {
	request ??= apiFetch<Features>('/features')
		.then((res) => (res.ok ? res.data : { password_reset: false }))
		.catch(() => ({ password_reset: false }))
	return request
}

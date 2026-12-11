import { apiFetch } from './api-fetch'

type MessageResponse = { message: string }

export const requestPasswordReset = (body: { email_address: string }) =>
	apiFetch<MessageResponse>('/password', {
		method: 'POST',
		body: JSON.stringify(body),
	})

export const resetPassword = (body: {
	token: string
	password: string
	password_confirmation: string
}) =>
	apiFetch<MessageResponse>('/password', {
		method: 'PUT',
		body: JSON.stringify(body),
	})

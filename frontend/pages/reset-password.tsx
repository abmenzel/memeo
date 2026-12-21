import type { NextPage } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FormEvent, ForwardedRef, forwardRef, useEffect, useState } from 'react'
import PageTransition from '../components/animations/PageTransition'
import { Button, PasswordInput } from '../components/ui'
import { usePasswordReset } from '../hooks/usePasswordReset'
import { resetPassword } from '../lib/api/passwords'

type ResetPasswordPageRef = ForwardedRef<HTMLDivElement>

type Status = 'loading' | 'form' | 'invalid' | 'done'

// The token comes in the URL fragment (#token=…). Read it once, then remove it from the address bar and history.
const takeTokenFromUrl = (): string | null => {
	const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
	if (token) window.history.replaceState(null, '', window.location.pathname)
	return token
}

const headings: Record<Status, string> = {
	loading: '',
	form: 'Choose a new password',
	invalid: 'Link expired',
	done: 'Password changed',
}

const ResetPassword: NextPage = forwardRef((props, ref: ResetPasswordPageRef) => {
	const router = useRouter()
	const passwordResetEnabled = usePasswordReset()
	const [status, setStatus] = useState<Status>('loading')
	const [token, setToken] = useState('')
	const [password, setPassword] = useState('')
	const [confirmation, setConfirmation] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const urlToken = takeTokenFromUrl()
		setToken(urlToken ?? '')
		setStatus(urlToken ? 'form' : 'invalid')
	}, [])

	useEffect(() => {
		if (passwordResetEnabled === false) router.replace('/login')
	}, [passwordResetEnabled, router])

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault()
		setError(null)

		if (password !== confirmation) {
			setError("The passwords don't match.")
			return
		}

		setSubmitting(true)
		try {
			const res = await resetPassword({ token, password, password_confirmation: confirmation })
			if (res.ok) {
				// The server ended every session, including this browser's.
				localStorage.removeItem('token')
				setStatus('done')
			} else if (res.error.status === 410) {
				setStatus('invalid')
			} else {
				setError(res.error.message)
			}
		} catch {
			setError('Something went wrong. Check your connection and try again.')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<>
			<Head>
				<title>Memeo - Choose a new password</title>
				<meta name='description' content='Memeo' />
				<meta name='referrer' content='no-referrer' />
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<PageTransition ref={ref}>
				{passwordResetEnabled && status !== 'loading' && (
					<div className='mb-8 mx-auto text-center w-full max-w-sm flex-grow flex flex-col justify-center items-center gap-2'>
						<h1 className='font-extrabold text-3xl mb-0 font-serif'>{headings[status]}</h1>
						{status === 'done' && (
							<div role='status' className='flex flex-col items-center gap-4 my-4'>
								<p>Your password has been changed, and you&apos;ve been logged out on all devices.</p>
								{/* A full page load, so the app starts without the old session. */}
								{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
								<a
									href='/login'
									className='inline-flex items-center rounded-md p-1.5 px-2 text-sm leading-none bg-theme-dark text-orange-100 focus-visible:outline-theme-dark outline-offset-4'>
									Log in
								</a>
							</div>
						)}
						{status === 'invalid' && (
							<div role='alert' className='flex flex-col items-center gap-3 my-4'>
								<p>This reset link is invalid or has expired.</p>
								<Link href='/forgot-password' className='text-sm underline'>
									Request a new link
								</Link>
							</div>
						)}
						{status === 'form' && (
							<form onSubmit={handleSubmit} className='flex flex-col items-center gap-2 w-full'>
								<div className='flex flex-col gap-2 my-4 w-full'>
									<PasswordInput
										name='password'
										placeholder='New password'
										autoComplete='new-password'
										value={password}
										onChange={setPassword}
										describedBy='password-hint'
										required
									/>
									<PasswordInput
										name='password_confirmation'
										placeholder='Repeat new password'
										autoComplete='new-password'
										value={confirmation}
										onChange={setConfirmation}
										required
									/>
									<p id='password-hint' className='text-xs text-left opacity-75 text-pretty'>
										At least 15 characters. A few random words work well, like &ldquo;lamp
										orbit cactus river&rdquo;.
									</p>
								</div>
								{error && (
									<p role='alert' className='text-sm text-red-800 text-pretty'>
										{error}
									</p>
								)}
								<Button variant='primary' disabled={submitting}>
									{submitting ? 'Saving…' : 'Save new password'}
								</Button>
							</form>
						)}
					</div>
				)}
			</PageTransition>
		</>
	)
})

ResetPassword.displayName = 'ResetPassword'

export default ResetPassword

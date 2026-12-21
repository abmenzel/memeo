import type { NextPage } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FormEvent, ForwardedRef, forwardRef, useEffect, useState } from 'react'
import PageTransition from '../components/animations/PageTransition'
import { Button, inputClassName } from '../components/ui'
import { usePasswordReset } from '../hooks/usePasswordReset'
import { requestPasswordReset } from '../lib/api/passwords'

type ForgotPasswordPageRef = ForwardedRef<HTMLDivElement>

const ForgotPassword: NextPage = forwardRef((props, ref: ForgotPasswordPageRef) => {
	const router = useRouter()
	const passwordResetEnabled = usePasswordReset()
	const [email, setEmail] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [sentTo, setSentTo] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (passwordResetEnabled === false) router.replace('/login')
	}, [passwordResetEnabled, router])

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault()
		setError(null)
		setSubmitting(true)
		try {
			const res = await requestPasswordReset({ email_address: email })
			if (res.ok) {
				setSentTo(email)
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
				<title>Memeo - Forgot password</title>
				<meta name='description' content='Memeo' />
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<PageTransition ref={ref}>
				{passwordResetEnabled && (
					<div className='mb-8 mx-auto text-center w-full max-w-sm flex-grow flex flex-col justify-center items-center gap-2'>
						<h1 className='font-extrabold text-3xl mb-0 font-serif'>
							Forgot password
						</h1>
						{sentTo ? (
							<div role='status' className='flex flex-col gap-3 my-4 text-pretty'>
								<p>
									If an account exists for{' '}
									<strong className='font-serif font-bold'>{sentTo}</strong>, we&apos;ve sent it a
									link to choose a new password.
								</p>
								<p className='text-sm opacity-75'>
									The link expires in 15 minutes. If it doesn&apos;t arrive, check your spam
									folder or try again.
								</p>
							</div>
						) : (
							<form onSubmit={handleSubmit} className='flex flex-col items-center gap-2'>
								<p className='text-sm mt-2 text-pretty'>
									Enter the email you signed up with, and we&apos;ll send you a link to choose a
									new password.
								</p>
								<div className='flex flex-col gap-2 my-4 w-full'>
									<input
										className={inputClassName}
										type='email'
										name='email'
										autoComplete='email'
										aria-label='E-mail'
										placeholder='E-mail'
										required
										value={email}
										onChange={(event) => setEmail(event.target.value)}
									/>
								</div>
								{error && (
									<p role='alert' className='text-sm text-red-800'>
										{error}
									</p>
								)}
								<Button variant='primary' disabled={submitting}>
									{submitting ? 'Sending…' : 'Send reset link'}
								</Button>
							</form>
						)}
						<p className='text-sm mt-2 absolute bottom-4'>
							Remembered it?{' '}
							<Link href='/login' className='hit-area underline'>
								Log in
							</Link>
						</p>
					</div>
				)}
			</PageTransition>
		</>
	)
})

ForgotPassword.displayName = 'ForgotPassword'

export default ForgotPassword

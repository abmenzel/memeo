import { AnimatePresence } from 'framer-motion'
import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { AppProvider } from '../context/app'
import { ToastProvider } from '../context/ToastContext'
import '../styles/globals.css'

function MyApp({ Component, pageProps }: AppProps) {
	const router = useRouter()
	const pageKey = router.asPath

	// pathname, since asPath includes ?query and #hash.
	const pagesWithoutNavBar = ['/', '/login', '/signup', '/forgot-password', '/reset-password']
	const hideNavBar = pagesWithoutNavBar.includes(router.pathname)

	return (
		<AppProvider>
			<ToastProvider>
				<Layout hideNavBar={hideNavBar}>
					<AnimatePresence initial={false} mode='popLayout'>
						<Component {...pageProps} key={pageKey} />
					</AnimatePresence>
				</Layout>
			</ToastProvider>
		</AppProvider>
	)
}

export default MyApp

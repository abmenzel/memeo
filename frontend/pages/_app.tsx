import { AnimatePresence } from 'framer-motion'
import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { AppProvider } from '../context/app'
import { ToastProvider } from '../context/ToastContext'
import '../styles/globals.css'

function MyApp({ Component, pageProps }: AppProps) {
	// pathname, since asPath includes ?query and #hash.
	const { pathname } = useRouter()

	const pagesWithoutNavBar = ['/', '/login', '/signup', '/forgot-password', '/reset-password']
	const hideNavBar = pagesWithoutNavBar.includes(pathname)

	return (
		<AppProvider>
			<ToastProvider>
				<Layout hideNavBar={hideNavBar}>
					<AnimatePresence initial={false} mode='popLayout'>
						<Component {...pageProps} key={pathname} />
					</AnimatePresence>
				</Layout>
			</ToastProvider>
		</AppProvider>
	)
}

export default MyApp

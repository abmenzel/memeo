import { AnimatePresence } from 'framer-motion'
import { NextPage } from 'next'
import Head from 'next/head'
import { ForwardedRef, forwardRef, useContext } from 'react'
import DeckList from '../../components/DeckList'
import DeckListFilter from '../../components/DeckListFilter'
import LoadingScreen from '../../components/LoadingScreen'
import PageTransition from '../../components/animations/PageTransition'
import { AppContext } from '../../context/app'

type DashboardPageRef = ForwardedRef<HTMLDivElement>

const Dashboard: NextPage = forwardRef((props, ref: DashboardPageRef) => {
	const { state } = useContext(AppContext)
	const isLoading = state.userLoading || state.decksLoading
	return (
		<>
			<Head>
				<title>Memeo - Simple Flashcards</title>
				<meta name='description' content='Memeo' />
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<PageTransition ref={ref}>
				<AnimatePresence initial={false} mode='popLayout'>
					{isLoading && <LoadingScreen />}
				</AnimatePresence>
				{!isLoading && (
					<div className='w-full flex-grow flex flex-col'>
						<div className='sticky top-0 z-20 w-full text-center flex flex-col items-center pt-4 pb-2 bg-orange-100 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-6 after:bg-gradient-to-b after:from-orange-100'>
							{state.user && (
								<p className='text-xs mb-1'>
									{state.user.email_address}&apos;s
								</p>
							)}
							<h1 className='text-3xl mb-0 font-serif font-extrabold'>
								Card Decks
							</h1>
							{state.tags && state.tags.length > 0 && <DeckListFilter />}
						</div>
						<DeckList className='flex-grow pt-4 pb-4' />
					</div>
				)}
			</PageTransition>
		</>
	)
})

Dashboard.displayName = 'Dashboard'

export default Dashboard

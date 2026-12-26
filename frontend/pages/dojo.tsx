import { AnimatePresence, motion } from 'framer-motion'
import Head from 'next/head'
import { ForwardedRef, forwardRef } from 'react'
import CardCarousel from '../components/CardCarousel'
import Tag from '../components/Tag'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import PageTransition from '../components/animations/PageTransition'
import { useActiveDeck } from '../hooks/useActiveDeck'

type DojoPageRef = ForwardedRef<HTMLDivElement>

const Dojo = forwardRef((props, ref: DojoPageRef) => {
	const activeDeck = useActiveDeck()

	return (
		<>
			<Head>
				<title>Memeo | Dojo</title>
				<meta name='description' content='Memeo' />
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<PageTransition ref={ref}>
				{activeDeck ? (
					<div className='no-pull-refresh w-full flex-grow flex flex-col'>
						<AnimatePresence>
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								className='pt-4'>
								<PageHeader backHref='/dashboard'>
									{activeDeck.tags.map((tag) => (
										<Tag className='text-[11px]' tag={tag} key={tag.id} />
									))}
									<h2 className='font-serif text-lg leading-tight tall:text-xl tall:leading-normal font-bold break-words max-w-full'>
										{activeDeck.name}
									</h2>
								</PageHeader>
							</motion.div>
						</AnimatePresence>

						<CardCarousel key={activeDeck.id} deck={activeDeck} />
					</div>
				) : (
					<LoadingScreen />
				)}
			</PageTransition>
		</>
	)
})

Dojo.displayName = 'Dojo'

export default Dojo

import { AnimatePresence } from 'framer-motion'
import { ReactNode, useContext } from 'react'
import { AppContext } from '../context/app'
import Modal from './Modal'
import Navbar from './Navbar'

const Layout = ({
	children,
	hideNavBar,
}: {
	children: ReactNode
	hideNavBar?: boolean
}) => {
	const { state, actions } = useContext(AppContext)
	const { hideModal } = actions
	// The document scrolls rather than an inner div, so mobile browsers can collapse their toolbars.
	// Clipped sideways, so cards sliding in and out don't widen the page.
	return (
		<div className='overflow-x-clip font-body bg-orange-100 text-black min-h-app flex flex-col items-center'>
			<Modal stack={state.modalStack} onClose={() => hideModal()} />
			<div className='max-w-xl w-full flex flex-col items-center px-4 flex-grow'>
				{children}
			</div>
			<AnimatePresence>{!hideNavBar && <Navbar />}</AnimatePresence>
		</div>
	)
}

export default Layout

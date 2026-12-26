import { TextareaAutosize } from '@mui/material'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import {
	ChangeEvent,
	ChangeEventHandler,
	KeyboardEvent,
	KeyboardEventHandler,
	MouseEventHandler,
	createRef,
	useEffect,
	useRef,
	useState,
} from 'react'
import { useDoubleTap } from 'use-double-tap'
import { claimVerticalSwipes } from '../lib/claimVerticalSwipes'
import { limits } from '../lib/utils'
import CardType from '../models/Card'

const SWIPE_DISTANCE = 80
const FLICK_DISTANCE = 30
const FLICK_SPEED = 0.4 // px per ms
const KEYBOARD_MIN_HEIGHT = 150

const Card = ({
	card,
	flipCard,
	direction,
	editing,
	setActiveInput,
	setFlipCard,
	updateCard,
	setEditing,
	onSwipe,
}: {
	direction: 'left' | 'right'
	card: CardType
	setFlipCard: Function
	flipCard: boolean
	editing: CardType | null
	setActiveInput: (input: HTMLTextAreaElement | null) => void
	updateCard: (card: CardType) => Promise<void>
	setEditing: Function
	onSwipe: (direction: 'left' | 'right') => void
}) => {
	const [front, setFront] = useState<string>(card.front)
	const [back, setBack] = useState<string>(card.back)
	const [prevCard, setPrevCard] = useState(card)
	// Keys the animation. AnimatePresence replays the entrance if a key returns while it is still exiting.
	const [visit, setVisit] = useState(0)

	if (card !== prevCard) {
		setPrevCard(card)
		if (card.id !== prevCard.id) setVisit(visit + 1)
		setFront(card.front)
		setBack(card.back)
	}

	const wrapperRef = useRef<HTMLDivElement>(null)
	const draggedRef = useRef(false)

	const bind = useDoubleTap(() => {
		setEditing(card)
	})

	const disableFront = !(front.length === 0 || editing?.id === card.id)
	const disableBack = !(back.length === 0 || editing?.id === card.id)

	useEffect(() => {
		if (wrapperRef.current) {
			wrapperRef.current.style.animation = 'none'
			wrapperRef.current.offsetHeight
			wrapperRef.current.style.animation = ''
		}
	}, [card])

	const changeFront: ChangeEventHandler<HTMLTextAreaElement> = (
		event: ChangeEvent
	) => {
		setFront((event.target as HTMLInputElement).value)
	}
	const changeBack: ChangeEventHandler<HTMLTextAreaElement> = (
		event: ChangeEvent
	) => {
		setBack((event.target as HTMLInputElement).value)
	}

	const handleBlur = () => {
		if (card.front !== front) {
			updateCard({ ...card, front })
		}
		if (card.back !== back) {
			updateCard({ ...card, back })
		}
		setEditing(null)
	}

	const handleCardClick: MouseEventHandler<Element> = () => {
		if (!editing) {
			setFlipCard(!flipCard)
		}
	}

	// Not framer's onDragEnd: it misses quick swipes when the press and release land in the same frame.
	const handlePointerDown = (down: React.PointerEvent) => {
		draggedRef.current = false
		if (editing || !down.isPrimary) return
		const listeners = new AbortController()
		const handlePointerUp = (up: PointerEvent) => {
			if (up.pointerId !== down.pointerId) return
			listeners.abort()
			const x = up.clientX - down.clientX
			const y = up.clientY - down.clientY
			const distance = Math.max(Math.abs(x), Math.abs(y))
			const isFlick = distance > FLICK_DISTANCE && distance / (up.timeStamp - down.timeStamp) > FLICK_SPEED
			const isSwipe = distance > SWIPE_DISTANCE || isFlick
			draggedRef.current = Math.abs(x) > 5 || isSwipe
			if (!isSwipe) return
			if (Math.abs(y) > Math.abs(x)) setFlipCard(!flipCard)
			else onSwipe(x < 0 ? 'left' : 'right')
		}
		window.addEventListener('pointerup', handlePointerUp, { signal: listeners.signal })
		window.addEventListener('pointercancel', () => listeners.abort(), { signal: listeners.signal })
	}

	// Android keeps the input focused when the keyboard is closed with the back button.
	useEffect(() => {
		const viewport = window.visualViewport
		if (!editing || !viewport) return
		let lowest = viewport.height
		const handleResize = () => {
			lowest = Math.min(lowest, viewport.height)
			if (viewport.height - lowest > KEYBOARD_MIN_HEIGHT && document.activeElement instanceof HTMLElement) {
				document.activeElement.blur()
			}
		}
		viewport.addEventListener('resize', handleResize)
		return () => viewport.removeEventListener('resize', handleResize)
	}, [editing])

	const handleTextClick = (event: any, disabled: boolean) => {
		if (!disabled) {
			event.stopPropagation()
			setEditing(card)
		}
	}

	const handleKey: KeyboardEventHandler<HTMLTextAreaElement> = (
		event: KeyboardEvent
	): void => {
		if (!editing) return
		if (
			(event.code === 'Enter' && event.shiftKey == false) ||
			event.code === 'Escape'
		) {
			setEditing(null)
		}
	}

	const activeCardInputRef = createRef<HTMLTextAreaElement>()

	useEffect(() => {
		if (activeCardInputRef.current) {
			setActiveInput(activeCardInputRef.current)
		}
	}, [activeCardInputRef, setActiveInput])

	const variants = {
		initial: (direction: 'left' | 'right') => ({
			x: direction === 'right' ? 'calc(100% + 1rem)' : 'calc(-100% - 1rem)',
			opacity: 0,
			rotate: direction === 'right' ? '5deg' : '-5deg',
		}),
		animate: { x: 0, opacity: 1, rotate: '0deg' },
		exit: (direction: 'left' | 'right') => ({
			x: direction === 'left' ? 'calc(100% + 1rem)' : 'calc(-100% - 1rem)',
			opacity: 0,
			rotate: direction === 'left' ? '5deg' : '-5deg',
		}),
	}

	return (
		<AnimatePresence custom={direction} mode='popLayout' initial={false}>
			<motion.div
				variants={variants}
				custom={direction}
				initial="initial"
				animate="animate"
				exit="exit"
				key={visit}
				transition={{ duration: 0.2, ease: 'easeOut' }}
				drag={editing ? false : 'x'}
				dragDirectionLock
				dragConstraints={{ left: 0, right: 0 }}
				dragElastic={0.6}
				onPointerDown={handlePointerDown}
				onClickCapture={(event) => {
					if (draggedRef.current) event.stopPropagation()
				}}
				ref={wrapperRef}
				className={clsx('relative flex text-center w-full max-w-md')}>
				{/* my-auto rather than flex centering, so overflowing text scrolls from its first line. iOS doesn't deliver
				    taps on disabled textareas, hence pointer-events-none so they reach the flip handler. The faces scroll, so
				    they need their own touch-pan-y to leave horizontal swipes to the drag. */}
				<div
					{...bind}
					ref={claimVerticalSwipes}
					className='font-serif w-full flex items-center overflow-visible'>
					<div
						onClick={handleCardClick}
						className={`${
							flipCard && 'opacity-0 pointer-events-none'
						} w-full shrink-0 transition-all cursor-pointer`}>
						<div
							data-scroll-area
							className={`${
								flipCard && 'opacity-0 rotate-xy-180'
							} max-h-96 overflow-y-auto touch-pan-y transition-all duration-300 border rounded-md flex flex-col bg-gradient-to-br to-orange-150 bg-opacity-5 from-orange-75 aspect-video border-gray-600 border-opacity-10 shadow-xl shadow-orange-175 hover:shadow-2xl`}>
							<TextareaAutosize
								ref={!flipCard ? activeCardInputRef : null}
								disabled={disableFront}
								maxLength={limits.cardFront}
								className={clsx(
									'appearance-none font-serif outline-none transition-none text-center bg-transparent font-bold resize-none w-full shrink-0 px-4 py-2 my-auto',
									disableFront && 'pointer-events-none',
									(front.length > 80 && 'text-base') ||
									(front.length > 60 && 'text-lg') ||
									(front.length > 40 && 'text-xl') ||
									(front.length > 10 && 'text-2xl') ||
									(front.length > 4 && 'text-3xl') ||
									'text-4xl',
								)}
								value={front}
								placeholder={'Card front'}
								onClick={(event) =>
									handleTextClick(event, disableFront)
								}
								onChange={changeFront}
								onKeyDown={handleKey}
								onBlur={handleBlur}
								onFocus={(e) =>
									e.currentTarget.setSelectionRange(
										e.currentTarget.value.length,
										e.currentTarget.value.length
									)
								}
							/>
						</div>
					</div>
					<div
						onClick={handleCardClick}
						className={`${
							!flipCard && 'opacity-0 pointer-events-none'
						} w-full shrink-0 -translate-x-full transition-all cursor-pointer`}>
						<div
							data-scroll-area
							className={`${
								!flipCard && 'opacity-0 -rotate-xy-180'
							} max-h-96 overflow-y-auto touch-pan-y transition-all duration-300 border rounded-md flex flex-col bg-gradient-to-br to-orange-150 bg-opacity-5 from-orange-75 aspect-video border-gray-600 border-opacity-10 shadow-xl shadow-orange-175 hover:shadow-2xl`}>
							<TextareaAutosize
								ref={flipCard ? activeCardInputRef : null}
								disabled={disableBack}
								maxLength={limits.cardBack}
								className={clsx(
									'transition-none outline-none text-center bg-transparent resize-none w-full shrink-0 px-4 py-2 my-auto',
									disableBack && 'pointer-events-none',
									(back.length > 60 && 'text-base') ||
									(back.length > 40 && 'text-lg') ||
									(back.length > 10 && 'text-xl') ||
									(back.length > 4 && 'text-2xl') ||
									'text-3xl',
								)}
								value={back}
								placeholder={'Card back'}
								onClick={(event) =>
									handleTextClick(event, disableBack)
								}
								onFocus={(e) =>
									e.currentTarget.setSelectionRange(
										e.currentTarget.value.length,
										e.currentTarget.value.length
									)
								}
								onKeyDown={handleKey}
								onChange={changeBack}
								onBlur={handleBlur}
							/>
						</div>
					</div>
				</div>
			</motion.div>
		</AnimatePresence>
	)
}

export default Card

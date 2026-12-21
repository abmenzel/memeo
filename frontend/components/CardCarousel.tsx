import arrayShuffle from 'array-shuffle'
import { AnimatePresence, motion } from 'framer-motion'
import { PlusCircle } from 'lucide-react'
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AppContext } from '../context/app'
import { toast } from '../context/ToastContext'
import { cardIsEmpty, pluralize, template } from '../lib/utils'
import ICard from '../models/Card'
import Deck from '../models/Deck'
import Card from './Card'
import Toolbar from './Toolbar'

const CardCarousel = ({ deck }: { deck: Deck }) => {
	const { state, actions } = useContext(AppContext)
	// Card ids in shuffled order. Cards added since the last shuffle follow in deck order.
	const [order, setOrder] = useState<number[]>([])
	const cards = useMemo(() => {
		const ordered = order.flatMap((id) => deck.cards.find((card) => card.id === id) ?? [])
		return [...ordered, ...deck.cards.filter((card) => !order.includes(card.id))]
	}, [deck.cards, order])
	const [activeCardIdx, setActiveCardIdx] = useState(0)
	const activeCard: ICard | undefined = cards[activeCardIdx]
	const [flipCard, setFlipCard] = useState(state.options.initialFlipState)
	const [editing, setEditing] = useState<ICard | null>(null)
	const [direction, setDirection] = useState<'left' | 'right'>('right')
	// A ref, so the focus below gets the face that is showing once a double tap's two flips have settled.
	const activeInputRef = useRef<HTMLTextAreaElement | null>(null)
	const [shuffling, setShuffling] = useState(false)

	// When a card is added or removed, go to the new empty card or back to the start.
	const [prevCardCount, setPrevCardCount] = useState(0)
	if (cards.length !== prevCardCount) {
		setPrevCardCount(cards.length)
		const lastCard = cards[cards.length - 1]
		if (lastCard) setActiveCardIdx(cardIsEmpty(lastCard) ? cards.length - 1 : 0)
	}

	// Start editing when moving to an empty card.
	const [prevActiveCard, setPrevActiveCard] = useState<ICard | undefined>()
	if (activeCard !== prevActiveCard) {
		setPrevActiveCard(activeCard)
		if (prevActiveCard && activeCard && cardIsEmpty(activeCard)) setEditing(activeCard)
	}

	// Delete a card that was left empty.
	const lastActiveCardRef = useRef<ICard | undefined>()
	useEffect(() => {
		const lastActiveCard = lastActiveCardRef.current
		lastActiveCardRef.current = activeCard
		if (!lastActiveCard || !activeCard) return
		if (cardIsEmpty(lastActiveCard) && lastActiveCard.id !== activeCard.id) {
			actions.deleteCard(lastActiveCard)
		}
	}, [activeCard, actions])

	const updateCard = async (card: ICard) => {
		try {
			await actions.updateCard(card)
		} catch {
			toast({ message: 'Could not save the card', type: 'error' })
		}
	}

	useEffect(() => {
		if (!editing) return
		setTimeout(() => {
			activeInputRef.current?.focus()
		}, 300) // wait for animation to finish
	}, [editing])

	const next = () => {
		if (editing) return
		const newCardIdx = (activeCardIdx + 1) % cards.length
		setDirection('right')
		setFlipCard(state.options.initialFlipState)
		setActiveCardIdx(newCardIdx)
	}
	const prev = () => {
		if (editing) return
		setDirection('left')
		setEditing(null)
		const newCardIdx =
			activeCardIdx - 1 < 0
				? cards.length - 1
				: (activeCardIdx - 1) % cards.length
		setFlipCard(state.options.initialFlipState)
		setActiveCardIdx(newCardIdx)
	}

	const handleNewCard = async () => {
		if (!deck.id) return
		const lastCard = cards[cards.length - 1]
		if (lastCard && cardIsEmpty(lastCard)) return
		actions.addCard(template.newCard(deck.id))
	}

	const handleGlobalKey = (event: KeyboardEvent) => {
		if (document.activeElement != document.body) return
		switch (event.code) {
			case 'ArrowRight':
				next()
				return
			case 'ArrowLeft':
				prev()
				return
			case 'Space':
				setFlipCard(!flipCard)
				return
			case 'KeyE':
				setEditing(activeCard)
				return
			case 'KeyN':
				handleNewCard()
				return
		}
	}

	useEffect(() => {
		document.addEventListener('keyup', handleGlobalKey)
		return () => {
			document.removeEventListener('keyup', handleGlobalKey)
		}
	})

	const handleShuffle = () => {
		setShuffling(true)

		// Shuffle after a brief delay to show the shuffling state
		setTimeout(() => {
			setOrder(arrayShuffle(cards.map((card) => card.id)))

			// If we had an active card, find its new position after shuffle
			setActiveCardIdx(0)

			setShuffling(false)
		}, 500) // Show shuffling state for 500ms
	}

	const handleEdit = (event: React.MouseEvent) => {
		event.stopPropagation()
		if (editing) {
			setEditing(null)
		} else {
			setEditing(cards[activeCardIdx])
		}
	}

	const handleNewRating = (newRating: number) => {
		const ratingRelative = (newRating - 0) / (5 - 0)
		if (!activeCard) return
		if (ratingRelative !== activeCard.rating) {
			const newCard = {
				...activeCard,
				rating: ratingRelative,
			}
			updateCard(newCard)
		}
	}

	return (
		<div className='flex-grow flex flex-col max-w-xl w-full'>
			{cards.length > 0 ? (
				<>
					<AnimatePresence>
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							className='text-center text-xs'>
							{activeCardIdx + 1} / {pluralize(cards.length, 'card')}
						</motion.div>
					</AnimatePresence>
					<AnimatePresence mode='wait'>
						{shuffling ? (
							<motion.div
								key="shuffling"
								initial={{ scale: 0.5, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								exit={{ scale: 1.1, opacity: 0 }}
								className='flex-grow text-xl flex flex-col items-center justify-center'>
									Shuffling
							</motion.div>
						) : (
							<motion.div
								key="card"
								initial={{ scale: 0.9, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								className='relative flex-grow flex flex-col items-center justify-center'>
								{cards.length > 0 && activeCard && (
									<Card
										card={activeCard}
										setFlipCard={setFlipCard}
										updateCard={updateCard}
										direction={direction}
										setActiveInput={(input) => {
											activeInputRef.current = input
										}}
										setEditing={setEditing}
										editing={editing}
										flipCard={flipCard}
										onSwipe={(swipeDirection) =>
											swipeDirection === 'left' ? next() : prev()
										}
									/>
								)}
							</motion.div>
						)}
					</AnimatePresence>

					<Toolbar
						activeCard={cards[activeCardIdx]}
						activeCardIdx={activeCardIdx}
						handleNewRating={handleNewRating}
						nextCard={next}
						prevCard={prev}
						handleNewCard={handleNewCard}
						setFlipCard={() => setFlipCard(!flipCard)}
						handleEdit={handleEdit}
						handleShuffle={handleShuffle}
						editing={editing}
						setActiveCardIdx={setActiveCardIdx}
					/>
				</>
			) : (
				<div className='flex flex-col gap-y-4 text-center flex-grow items-center justify-center'>
					<p>This deck is empty.</p>
					<button className='btn-primary' onClick={handleNewCard}>
						<PlusCircle />
						Add card
					</button>
				</div>
			)}
		</div>
	)
}

export default CardCarousel

import { TextareaAutosize } from '@mui/material'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2 } from 'lucide-react'
import Head from 'next/head'
import {
	ForwardedRef,
	forwardRef,
	useContext,
	useRef,
	useState,
} from 'react'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import PageTransition from '../components/animations/PageTransition'
import Tag from '../components/Tag'
import { Button } from '../components/ui'
import { AppContext } from '../context/app'
import { toast } from '../context/ToastContext'
import { useActiveDeck } from '../hooks/useActiveDeck'
import { limits, template } from '../lib/utils'
import Card from '../models/Card'

type EditorPageRef = ForwardedRef<HTMLDivElement>

const Editor = forwardRef((props, ref: EditorPageRef) => {
	const { actions } = useContext(AppContext)

	const activeDeck = useActiveDeck()
	const [cards, setCards] = useState<Card[]>([])
	const [loadedDeckId, setLoadedDeckId] = useState<number | null>(null)
	const [focusedRow, setFocusedRow] = useState<number | null>(null)

	const deleteButtonRef = useRef<HTMLButtonElement | null>(null)
	const saveFailedRef = useRef(false)

	// Load the cards once per deck. After that the rows are edited locally.
	if (activeDeck && activeDeck.id !== loadedDeckId) {
		setLoadedDeckId(activeDeck.id)
		setCards(activeDeck.cards)
	}

	const saveCard = async (card: Card) => {
		try {
			await actions.updateCard(card)
			saveFailedRef.current = false
		} catch {
			// Every keystroke saves, so only report the first failure in a row.
			if (!saveFailedRef.current) toast({ message: 'Could not save the card', type: 'error' })
			saveFailedRef.current = true
		}
	}

	const handleFrontChange = async (index: number, value: string) => {
		const updated = [...cards]
		updated[index] = { ...updated[index], front: value }
		setCards(updated)
		if (updated[index].id > 0) await saveCard(updated[index])
	}

	const handleBackChange = async (index: number, value: string) => {
		const updated = [...cards]
		updated[index] = { ...updated[index], back: value }
		setCards(updated)
		if (updated[index].id > 0) await saveCard(updated[index])
	}

	const handleAddRow = async () => {
		if (!activeDeck) return
		const newCard = template.newCard(activeDeck.id)
		const savedCard = await actions.addCard(newCard)
		setCards([...cards, savedCard])
		setFocusedRow(cards.length)
	}

	const handleDeleteClick = (index: number) => {
		actions.showModal({
			title: 'Delete Card',
			description: 'Are you sure you want to delete this card?',
			onConfirm: () => {
				const card = cards[index]
				if (card && card.id > 0) {
					actions.deleteCard(card)
				}
				const updated = cards.filter((_, i) => i !== index)
				setCards(updated)
				setFocusedRow(null)
			},
		})
	}

	return (
		<>
			<Head>
				<title>Memeo | Editor</title>
				<meta name='description' content='Memeo' />
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<PageTransition ref={ref}>
				{activeDeck ? (
					<div className='w-full flex-grow flex flex-col'>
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

						<div className='flex-grow py-6'>
							<div className='flex flex-col items-center'>
								<table className='w-full border-collapse'>
									<thead>
										<tr>
											<th className='text-left p-2 border-b border-gray-600 border-opacity-10 font-serif'>
												Front
											</th>
											<th className='text-left p-2 border-b border-gray-600 border-opacity-10 font-serif'>
												Back
											</th>
											<th className='w-12 border-b border-gray-600 border-opacity-10'></th>
										</tr>
									</thead>
									<tbody>
										{cards.map((card, index) => (
											<tr
												key={card.id > 0 ? card.id : `new-${index}`}
												className='transition-colors hover:bg-orange-75 hover:bg-opacity-10'>
												<td className='p-2 border-b border-gray-600 border-opacity-10'>
													<TextareaAutosize
														className='w-full bg-transparent outline-none resize-none font-serif text-base p-1 rounded border border-transparent focus:border-theme-dark focus:border-opacity-30'
														value={card.front}
														onChange={(e) =>
															handleFrontChange(index, e.target.value)
														}
														onFocus={() => setFocusedRow(index)}
														onBlur={(e) => {
															if (
																!e.currentTarget.contains(e.relatedTarget) &&
																e.relatedTarget !== deleteButtonRef.current
															) {
																setFocusedRow(null)
															}
														}}
														placeholder='Card front'
														maxLength={limits.cardFront}
														minRows={1}
													/>
												</td>
												<td className='p-2 border-b border-gray-600 border-opacity-10'>
													<TextareaAutosize
														className='w-full bg-transparent outline-none resize-none text-base p-1 rounded border border-transparent focus:border-theme-dark focus:border-opacity-30'
														value={card.back}
														onChange={(e) =>
															handleBackChange(index, e.target.value)
														}
														onFocus={() => setFocusedRow(index)}
														onBlur={(e) => {
															if (
																!e.currentTarget.contains(e.relatedTarget) &&
																e.relatedTarget !== deleteButtonRef.current
															) {
																setFocusedRow(null)
															}
														}}
														placeholder='Card back'
														maxLength={limits.cardBack}
														minRows={1}
													/>
												</td>
												<td className='p-2 border-b border-gray-600 border-opacity-10'>
													{focusedRow === index && (
														<Button
															ref={(el) => {
																deleteButtonRef.current = el
															}}
															onClick={() => handleDeleteClick(index)}
															className='p-1'>
															<Trash2 size={'1rem'} />
														</Button>
													)}
												</td>
											</tr>
										))}
									
									</tbody>
								</table>
	                            <Button onClick={handleAddRow} variant='primary' className='mt-4 mx-auto'>
													<Plus size={'1rem'} /> Add Card
												</Button>
							</div>
						</div>
					</div>
				) : (
					<LoadingScreen />
				)}
			</PageTransition>
		</>
	)
})

Editor.displayName = 'Editor'

export default Editor
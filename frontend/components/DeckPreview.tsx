import { GripVertical, MoreVertical } from 'lucide-react'
import React, { useContext, useMemo } from 'react'
import { AppContext } from '../context/app'
import { pluralize } from '../lib/utils'
import Deck from '../models/Deck'
import DeckOptions from './DeckOptions'
import Stars from './Stars'
import Tag from './Tag'
import { Button } from './ui'

type DeckPreviewProps = {
	deck: Deck
	handleProps: any
}

const DeckPreview = (props: DeckPreviewProps) => {
	const { deck } = props
	const { actions } = useContext(AppContext)
	const { showModal } = actions

	const handlePick = () => {
		actions.pickDeck(deck)
	}

	const averageRating = useMemo(() => {
		const sumOfRatings = deck.cards.reduce((acc, card) => acc + card.rating, 0)
		return sumOfRatings / deck.cards.length
	}, [deck.cards])

	return (
		<div
			onClick={handlePick}
			className='animate-moveUpSlight no-highlight cursor-pointer group mb-2 rounded-md text-sm transition-colors px-3 py-4 flex justify-between items-center gap-x-3 w-full bg-orange-150 active:bg-orange-175 md:hover:bg-orange-175'>
			<div className='flex flex-col min-w-0 flex-1'>
				{deck.tags.map((tag) => <Tag className='text-[10px]' tag={tag} key={tag.id} />)}
				<p className='font-serif font-extrabold text-sm md:text-lg line-clamp-2 break-words'>
					{deck.name ? deck.name : 'New deck'}
				</p>
				<p className='text-[11px]'>{pluralize(deck.cards.length, 'card')}</p>
			</div>
			<div className='flex items-center gap-x-1 shrink-0'>
				<Stars rating={averageRating ?? 0} />
				<div className='flex items-center gap-2'>
					<Button
						onClick={(event: React.MouseEvent) => {
							event.stopPropagation()
							showModal({
								title: 'Options',
								component: <DeckOptions deck={deck} />,
							})
						}}>
						<MoreVertical size={'1rem'} />
					</Button>
					{/* Overrides the drag library's touch-action, which lets a quick grab trigger pull-to-refresh. */}
					<Button {...props.handleProps} className='!touch-none'>
						<GripVertical size='1rem' />
					</Button>
				</div>
			</div>
		</div>
	)
}

export default DeckPreview

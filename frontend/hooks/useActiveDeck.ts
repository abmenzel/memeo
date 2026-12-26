import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/app'
import Deck from '../models/Deck'

// The deck from the page's ?deck= parameter. undefined while loading. Goes to the dashboard if there is no such deck.
export const useActiveDeck = (): Deck | undefined => {
	const { state } = useContext(AppContext)
	const { isReady, pathname, query, replace } = useRouter()
	const [pagePathname] = useState(pathname)
	const [deckId, setDeckId] = useState<number | null>(null)

	// A page that is animating out already sees the next page's URL, so it keeps its own deck.
	const isCurrentPage = pathname === pagePathname
	const queryDeckId = Number(query.deck) || null
	if (isReady && isCurrentPage && queryDeckId !== deckId) setDeckId(queryDeckId)

	const activeDeck = state.decks.find((deck) => deck.id === deckId)
	const isMissing = isReady && isCurrentPage && !state.decksLoading && !activeDeck

	useEffect(() => {
		if (isMissing) replace('/dashboard')
	}, [isMissing, replace])

	return activeDeck
}

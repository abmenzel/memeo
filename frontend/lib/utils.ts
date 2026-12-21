import Card from '../models/Card'
import Deck from '../models/Deck'
import Tag from '../models/Tag'

// Mirrors the length validations in the backend Deck and Card models.
export const limits = {
	deckName: 60,
	cardFront: 150,
	cardBack: 400,
}

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
	`${count} ${count === 1 ? singular : plural}`

export const cardIsEmpty = (card: Card) => {
	return card.back === '' && card.front === ''
}

export const template = {
	newDeck: (tag?: Tag): Deck => ({
		id: -1,
		name: 'Untitled Deck',
		cards: [],
		tags: tag ? [tag] : []
	}),
	newCard: (deck_id: number): Card => ({
		id: -1,
		deck_id: deck_id,
		front: '',
		back: '',
		rating: 0,
	}),
}

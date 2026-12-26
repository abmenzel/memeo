import AppState from '../models/AppState'

const initialAppState: AppState = {
	user: null,
	userLoading: true,
	decks: [],
	decksLoading: true,
	tags: [],
	activeTag: null,
	modalStack: [],
	options: {
		initialFlipState: false,
	},
}

export default initialAppState

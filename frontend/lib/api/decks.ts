import Deck from "../../models/Deck";
import { apiFetch } from "./api-fetch";

export const listDecks = () => apiFetch<Deck[]>(`/decks/`)

export const reorderDecks = (deckIds: number[]) =>
	apiFetch<null>(`/decks/order`, { method: 'PATCH', body: JSON.stringify({ deck_ids: deckIds }) })
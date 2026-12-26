import { createContext, ReactNode, useEffect, useReducer, useRef } from 'react'

import Router, { useRouter } from 'next/router'
import AppState from '../models/AppState'
import { IActions, types, useActions } from './actions'
import initialAppState from './initialState'
import { reducer } from './reducers'

const AppContext = createContext<{
	state: AppState
	actions: IActions
}>({ state: initialAppState, actions: {} as IActions })

type AppProviderProps = {
	children: ReactNode
}

const AppProvider = ({ children }: AppProviderProps) => {
	const [state, dispatch] = useReducer(reducer, initialAppState)
	const actions = useActions(dispatch)
	const { pathname } = useRouter()
	const modalStackLenRef = useRef(state.modalStack.length)

	useEffect(() => {
		modalStackLenRef.current = state.modalStack.length
	}, [state.modalStack])

	useEffect(() => {
		const onPopState = (event: PopStateEvent) => {
			const depth: number = event.state?.modal ?? 0
			const openModals = modalStackLenRef.current
			if (depth < openModals) dispatch({ type: types.HIDE_MODAL, payload: depth })
			// Going forward to a modal that was closed. It can't be reopened, so return to where we were.
			if (depth > openModals) window.history.go(openModals - depth)
		}
		// Closing a modal stays on the page, so the router has nothing to load.
		Router.beforePopState(({ as }) => modalStackLenRef.current === 0 || as !== Router.asPath)
		window.addEventListener("popstate", onPopState)
		return () => window.removeEventListener("popstate", onPopState)
	}, [])

	useEffect(() => {
		if (!state.user) {
			actions.syncUserFromSession()
		}

		if (state.user) {
			actions.syncUserDecks(state.user)
		}

		if (state.user) {
			actions.syncUserTags(state.user)
		}
	}, [state.user, actions])

	// Redirects replace the history entry, or going back would land on the page that redirects again.
	useEffect(() => {
		if (state.userLoading) return

		const publicPages = ['/', '/login', '/signup']
		// Reachable logged in or out, so a reset link works in any browser.
		const openPages = ['/forgot-password', '/reset-password']
		if (openPages.includes(pathname)) return

		if (state.user && publicPages.includes(pathname)) {
			Router.replace('/dashboard')
		}
		if (!state.user && !publicPages.includes(pathname)) {
			Router.replace('/login')
		}
	}, [state.user, state.userLoading, pathname])

	return (
		<AppContext.Provider value={{ state, actions }}>
			{children}
		</AppContext.Provider>
	)
}

export { AppContext, AppProvider }

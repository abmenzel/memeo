import { MouseEvent, PointerEvent, useEffect, useRef } from 'react'

const PRESS_DURATION = 500
const MOVE_TOLERANCE = 10

// Keeps the release from counting as a click on the element, or as a click outside a dialog the press opened.
const ignoreRelease = () => {
	const listeners = new AbortController()
	const options = { capture: true, passive: false, signal: listeners.signal }
	const swallow = (event: Event) => {
		event.preventDefault()
		event.stopPropagation()
		listeners.abort()
	}
	window.addEventListener('touchend', swallow, options)
	window.addEventListener('click', swallow, options)
	window.addEventListener('pointerdown', () => listeners.abort(), options)
	window.addEventListener('keydown', () => listeners.abort(), options)
}

// Also runs on right click and the keyboard's menu key. Presses on buttons inside the element are left alone.
export const useLongPress = (onLongPress: () => void) => {
	const timerRef = useRef<ReturnType<typeof setTimeout>>()
	const startRef = useRef({ x: 0, y: 0 })
	const isTouchRef = useRef(false)

	const cancel = () => clearTimeout(timerRef.current)

	useEffect(() => () => clearTimeout(timerRef.current), [])

	return {
		onPointerDown: (event: PointerEvent) => {
			cancel()
			isTouchRef.current = event.pointerType !== 'mouse'
			if (!event.isPrimary || event.button !== 0) return
			if ((event.target as Element).closest('button')) return
			startRef.current = { x: event.clientX, y: event.clientY }
			timerRef.current = setTimeout(() => {
				ignoreRelease()
				onLongPress()
			}, PRESS_DURATION)
		},
		onPointerMove: (event: PointerEvent) => {
			const { x, y } = startRef.current
			if (Math.hypot(event.clientX - x, event.clientY - y) > MOVE_TOLERANCE) cancel()
		},
		onPointerUp: () => {
			cancel()
			isTouchRef.current = false
		},
		onPointerCancel: () => {
			cancel()
			isTouchRef.current = false
		},
		onPointerLeave: cancel,
		onContextMenu: (event: MouseEvent) => {
			event.preventDefault()
			// Android sends this during a long press too, which the timer already handles.
			if (isTouchRef.current) return
			cancel()
			onLongPress()
		},
	}
}

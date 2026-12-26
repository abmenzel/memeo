// Stops the browser from scrolling or refreshing on vertical swipes, so the page gets to handle them. A swipe over a
// [data-scroll-area] that still has text to reveal in that direction scrolls as usual, as does one while typing.
// Used as a ref, since React's own touch listeners can't prevent scrolling.
export const claimVerticalSwipes = (element: HTMLElement | null) => {
	if (!element) return
	let start: Touch | null = null
	let isClaimed: boolean | null = null

	const canScroll = (target: EventTarget | null, y: number) => {
		const area = target instanceof Element ? target.closest('[data-scroll-area]') : null
		if (!area) return false
		// A pixel of slack, as scrollTop can be fractional.
		return y > 0 ? area.scrollTop > 1 : area.scrollTop + area.clientHeight < area.scrollHeight - 1
	}

	element.addEventListener('touchstart', (event) => {
		start = event.touches.length === 1 ? event.touches[0] : null
		isClaimed = null
	}, { passive: true })

	element.addEventListener('touchmove', (event) => {
		if (!start) return
		// The first real move settles it for the whole swipe.
		if (isClaimed === null) {
			const x = event.touches[0].clientX - start.clientX
			const y = event.touches[0].clientY - start.clientY
			if (x === 0 && y === 0) return
			isClaimed = Math.abs(y) > Math.abs(x)
				&& !element.contains(document.activeElement)
				&& !canScroll(event.target, y)
		}
		if (isClaimed && event.cancelable) event.preventDefault()
	}, { passive: false })
}

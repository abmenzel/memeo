import { useContext } from 'react'
import { AppContext } from '../context/app'
import clsx from 'clsx'

const ToggleFlip = () => {
	const { state, actions } = useContext(AppContext)

	return (
		<div className='rounded-lg backdrop-brightness-95 p-0.5 text-xs flex gap-1 items-center'>
			<button
				onClick={() => actions.setOptions({ initialFlipState: false })}
				className={clsx(
					'hit-area p-1.5 py-0.5 text-xs',
					{
						'btn-primary': !state.options.initialFlipState,
					},
					{
						'btn-secondary': state.options.initialFlipState,
					}
				)}>
				Front
			</button>
			<button
				onClick={() => actions.setOptions({ initialFlipState: true })}
				className={clsx(
					'hit-area p-1.5 py-0.5 text-xs',
					{
						'btn-primary': state.options.initialFlipState,
					},
					{
						'btn-secondary': !state.options.initialFlipState,
					}
				)}>
				Back
			</button>
		</div>
	)
}

export default ToggleFlip

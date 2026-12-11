import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

type Props = {
	name: string
	placeholder: string
	autoComplete: 'current-password' | 'new-password'
	value: string
	onChange: (value: string) => void
	describedBy?: string
	required?: boolean
}

export const inputClassName =
	'bg-black bg-opacity-[0.05] p-2 px-2.5 placeholder-theme-dark rounded-md focus-visible:outline-theme-dark outline-offset-4'

const PasswordInput: React.FC<Props> = ({
	name,
	placeholder,
	autoComplete,
	value,
	onChange,
	describedBy,
	required,
}) => {
	const [visible, setVisible] = useState(false)

	return (
		<div className='relative'>
			<input
				className={clsx(inputClassName, 'w-full pr-10')}
				type={visible ? 'text' : 'password'}
				name={name}
				aria-label={placeholder}
				placeholder={placeholder}
				autoComplete={autoComplete}
				autoCapitalize='off'
				autoCorrect='off'
				spellCheck={false}
				value={value}
				required={required}
				aria-describedby={describedBy}
				onChange={(event) => onChange(event.target.value)}
			/>
			<button
				type='button'
				onClick={() => setVisible(!visible)}
				aria-label={visible ? 'Hide password' : 'Show password'}
				aria-pressed={visible}
				className='absolute inset-y-0 right-0 flex items-center px-2.5 rounded-md opacity-60 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-theme-dark'>
				{visible ? <EyeOff size={18} /> : <Eye size={18} />}
			</button>
		</div>
	)
}

export default PasswordInput

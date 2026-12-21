import clsx from 'clsx'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { ReactNode } from 'react'
import { Button } from './ui'

type Props = {
	backHref: string
	children: ReactNode
	className?: string
}

const PageHeader: React.FC<Props> = ({ backHref, children, className }) => (
	<div className={clsx('grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-x-2 w-full text-center', className)}>
		<Link href={backHref} aria-label='Back' className='justify-self-start'>
			<Button>
				<ArrowLeft />
			</Button>
		</Link>
		<div className='flex flex-col items-center min-w-0'>{children}</div>
	</div>
)

export default PageHeader

import { useEffect, useState } from 'react'
import { getFeatures } from '../lib/api/features'

// Whether password reset by email is set up on the server. undefined while loading.
export const usePasswordReset = (): boolean | undefined => {
	const [enabled, setEnabled] = useState<boolean>()

	useEffect(() => {
		getFeatures().then((features) => setEnabled(features.password_reset))
	}, [])

	return enabled
}

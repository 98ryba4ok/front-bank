import { useEffect, useRef } from 'react'
import { trackEvent } from '../utils/metrics'

export const usePageTimer = (movieId?: number) => {
  const startRef = useRef(0)

  useEffect(() => {
    startRef.current = Date.now()

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        const seconds = Math.round((Date.now() - startRef.current) / 1000)
        trackEvent({ event_type: 'time_on_page', movie_id: movieId, value: seconds })
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      const seconds = Math.round((Date.now() - startRef.current) / 1000)
      trackEvent({ event_type: 'time_on_page', movie_id: movieId, value: seconds })
    }
  }, [movieId])
}

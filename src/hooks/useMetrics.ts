import { useCallback } from 'react'
import { trackEvent, type EventType, type MetricEvent } from '../utils/metrics'

export const useMetrics = () => {
  const track = useCallback(
    (eventType: EventType, extra?: Omit<MetricEvent, 'event_type'>) => {
      trackEvent({ event_type: eventType, ...extra })
    },
    [],
  )

  return { track }
}

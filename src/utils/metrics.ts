import { VITE_API_URL } from '../config'

export type EventType =
  | 'movie_open'
  | 'time_on_page'
  | 'trailer_play'
  | 'watchlist_add'
  | 'watchlist_remove'
  | 'rating_set'
  | 'comment_add'
  | 'search_query'
  | 'filter_apply'
  | 'recommendation_click'
  | 'bot_message_sent'

export interface MetricEvent {
  event_type: EventType
  movie_id?: number
  value?: number
}

const queue: MetricEvent[] = []
let flushTimer: ReturnType<typeof setInterval> | null = null

const flush = async () => {
  if (!queue.length) return
  const batch = queue.splice(0, queue.length)
  try {
    const token = localStorage.getItem('accessToken')
    const res = await fetch(`${VITE_API_URL}/api/events/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(batch),
    })
    if (res.status === 401) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      await fetch(`${VITE_API_URL}/api/events/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(batch),
      })
    }
  } catch {
    // silently drop failed metric batches
  }
}

const startTimer = () => {
  if (flushTimer) return
  flushTimer = setInterval(flush, 30_000)
}

const handleVisibilityChange = () => {
  if (document.visibilityState === 'hidden') flush()
}

if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', handleVisibilityChange)
  startTimer()
}

export const trackEvent = (event: MetricEvent) => {
  queue.push(event)
}

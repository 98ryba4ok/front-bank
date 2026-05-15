import { trackEvent } from './metrics'

describe('metrics', () => {
  it('trackEvent не бросает ошибок при добавлении события', () => {
    expect(() => trackEvent({ event_type: 'movie_open', movie_id: 1 })).not.toThrow()
  })

  it('trackEvent принимает все типы событий', () => {
    const events = [
      'movie_open', 'time_on_page', 'trailer_play', 'watchlist_add',
      'watchlist_remove', 'rating_set', 'comment_add', 'search_query',
      'filter_apply', 'recommendation_click', 'bot_message_sent',
    ] as const
    events.forEach((event_type) => {
      expect(() => trackEvent({ event_type })).not.toThrow()
    })
  })
})

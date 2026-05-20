import { useState } from 'react'
import { useGetWatchlistQuery } from '../../features/watchlist/watchlistApi'
import { useGetRecommendationsQuery, useGetHistoryQuery } from '../../features/movies/moviesApi'
import { useMetrics } from '../../hooks/useMetrics'
import { useAppSelector } from '../../app/hooks'
import MovieGrid from '../../components/MovieGrid/MovieGrid'
import styles from './ProfilePage.module.css'

type Tab = 'watchlist' | 'history' | 'recommendations'

const ProfilePage = () => {
  const [tab, setTab] = useState<Tab>('watchlist')
  const { track } = useMetrics()
  const user = useAppSelector((s) => s.auth.user)
  const { data: watchlist = [], isLoading: wlLoading } = useGetWatchlistQuery()
  const { data: recommendations = [], isLoading: recLoading } = useGetRecommendationsQuery()
  const { data: history = [], isLoading: histLoading } = useGetHistoryQuery()

  const watchlistMovies = watchlist.map((w) => w.movie)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
        <div>
          <h1 className={styles.name}>{user?.username}</h1>
          <p className={styles.email}>{user?.email}</p>
        </div>
      </div>

      <div className={styles.tabs}>
        {(['watchlist', 'history', 'recommendations'] as Tab[]).map((t) => (
          <button
            key={t}
            className={`${styles.tab} ${tab === t ? styles.active : ''}`}
            onClick={() => setTab(t)}
          >
            {{ watchlist: 'Избранное', history: 'История', recommendations: 'Рекомендации' }[t]}
          </button>
        ))}
      </div>

      {tab === 'watchlist' && (
        wlLoading
          ? <MovieGrid movies={[]} isLoading skeletonCount={8} showRating />
          : watchlistMovies.length > 0
            ? <MovieGrid movies={watchlistMovies} showRating />
            : <p className={styles.empty}>Список избранного пуст</p>
      )}

      {tab === 'history' && (
        histLoading
          ? <MovieGrid movies={[]} isLoading skeletonCount={8} />
          : history.length > 0
            ? <MovieGrid movies={history} />
            : <p className={styles.empty}>История просмотров пуста</p>
      )}

      {tab === 'recommendations' && (
        recLoading
          ? <MovieGrid movies={[]} isLoading skeletonCount={8} showRating />
          : recommendations.length > 0
            ? <MovieGrid
                movies={recommendations}
                showRating
                onRecommendationClick={(i) => track('recommendation_click', { value: i })}
              />
            : <p className={styles.empty}>Рекомендации появятся после оценки фильмов</p>
      )}
    </div>
  )
}

export default ProfilePage

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGetTrendingQuery, useGetRecommendationsQuery } from '../../features/movies/moviesApi'
import { useAddToWatchlistMutation } from '../../features/watchlist/watchlistApi'
import { useAppSelector } from '../../app/hooks'
import { useMetrics } from '../../hooks/useMetrics'
import MovieCard from '../../components/MovieCard/MovieCard'
import MovieCardSkeleton from '../../components/MovieCardSkeleton/MovieCardSkeleton'
import { PlayIcon, HeartIcon, SearchIcon } from '../../components/Icons/Icons'
import styles from './HomePage.module.css'

const POSTER_BASE = 'https://image.tmdb.org/t/p/original'

const HomePage = () => {
  const navigate = useNavigate()
  const { track } = useMetrics()
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated)
  const { data: trending, isLoading: trendingLoading } = useGetTrendingQuery()
  const { data: recommendations, isLoading: recLoading } = useGetRecommendationsQuery(undefined, {
    skip: !isAuthenticated,
  })
  const [addToWatchlist] = useAddToWatchlistMutation()
  const [search, setSearch] = useState('')

  const hero = trending?.[0]

  useEffect(() => {
    if (hero) track('movie_open', { movie_id: hero.id })
  }, [hero?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) navigate(`/movies?search=${encodeURIComponent(search.trim())}`)
  }

  const handleAddHeroToWatchlist = async () => {
    if (!hero) return
    if (!isAuthenticated) { navigate('/login'); return }
    await addToWatchlist({ movie_id: hero.id })
    track('watchlist_add', { movie_id: hero.id })
  }

  return (
    <div className={styles.page}>
      {trendingLoading && <div className={styles.heroSkeleton} />}
      {!trendingLoading && hero && (
        <div
          className={styles.hero}
          style={{ backgroundImage: `url(${POSTER_BASE}${hero.backdrop_path ?? hero.poster_path})` }}
        >
          <div className={styles.heroOverlay}>
            <h1 className={styles.heroTitle}>{hero.title}</h1>
            {hero.overview && (
              <p className={styles.heroOverview}>
                {hero.overview.length > 200 ? `${hero.overview.slice(0, 200)}...` : hero.overview}
              </p>
            )}
            <div className={styles.heroActions}>
              <button className={styles.btnPrimary} onClick={() => navigate(`/movies/${hero.id}`)}>
                <PlayIcon size={15} /> Смотреть трейлер
              </button>
              <button className={styles.btnSecondary} onClick={handleAddHeroToWatchlist}>
                <HeartIcon size={15} /> В избранное
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.content}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Найти фильм..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className={styles.searchBtn}><SearchIcon size={17} /></button>
        </form>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Сейчас популярно</h2>
          <div className={styles.scrollRow}>
            {trendingLoading
              ? Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className={styles.scrollItem}>
                    <MovieCardSkeleton />
                  </div>
                ))
              : (trending ?? []).map((m) => (
                  <div key={m.id} className={styles.scrollItem}>
                    <MovieCard movie={m} />
                  </div>
                ))
            }
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Рекомендуем для вас</h2>
          {!isAuthenticated ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>Войдите в аккаунт</p>
              <p className={styles.emptyText}>Мы подберём фильмы на основе ваших предпочтений</p>
              <button className={styles.btnPrimary} onClick={() => navigate('/login')}>Войти</button>
            </div>
          ) : recLoading ? (
            <div className={styles.scrollRow}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={styles.scrollItem}>
                  <MovieCardSkeleton />
                </div>
              ))}
            </div>
          ) : (recommendations ?? []).length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>Рекомендации формируются</p>
              <p className={styles.emptyText}>Посмотрите несколько фильмов — мы запомним что вам нравится и подберём подходящее</p>
            </div>
          ) : (
            <div className={styles.scrollRow}>
              {(recommendations ?? []).map((m, i) => (
                <div key={m.id} className={styles.scrollItem}>
                  <MovieCard
                    movie={m}
                    onRecommendationClick={() => track('recommendation_click', { value: i })}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default HomePage

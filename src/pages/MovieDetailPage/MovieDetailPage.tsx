import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetMovieQuery, useRateMovieMutation } from '../../features/movies/moviesApi'
import { useAddToWatchlistMutation, useRemoveFromWatchlistMutation, useGetWatchlistQuery } from '../../features/watchlist/watchlistApi'
import { useAppSelector } from '../../app/hooks'
import { useMetrics } from '../../hooks/useMetrics'
import { usePageTimer } from '../../hooks/usePageTimer'
import TrailerPlayer from '../../components/TrailerPlayer/TrailerPlayer'
import StarRating from '../../components/StarRating/StarRating'
import CommentList from '../../components/CommentList/CommentList'
import MovieDetailSkeleton from '../../components/MovieDetailSkeleton/MovieDetailSkeleton'
import { StarFillIcon, HeartIcon, HeartFillIcon } from '../../components/Icons/Icons'
import { useToast } from '../../components/Toast/ToastProvider'
import styles from './MovieDetailPage.module.css'

const POSTER_BASE = 'https://image.tmdb.org/t/p/w500'
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original'

const MovieDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const movieId = Number(id)
  const navigate = useNavigate()
  const { track } = useMetrics()
  usePageTimer(movieId)

  const { data: movie, isLoading } = useGetMovieQuery(movieId)
  const [rateMovie, { isLoading: rating }] = useRateMovieMutation()
  const [addToWatchlist, { isLoading: addingWL }] = useAddToWatchlistMutation()
  const [removeFromWatchlist, { isLoading: removingWL }] = useRemoveFromWatchlistMutation()
  const watchlistPending = addingWL || removingWL
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated)
  const { data: watchlist } = useGetWatchlistQuery(undefined, { skip: !isAuthenticated })

  const { toast } = useToast()
  const watchlistItem = watchlist?.find((w) => w.movie.id === movieId)
  const isInWatchlist = !!watchlistItem

  useEffect(() => {
    if (movie) track('movie_open', { movie_id: movie.id })
  }, [movie]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleRate = async (score: number) => {
    if (!isAuthenticated) return
    await rateMovie({ movieId, score })
    track('rating_set', { movie_id: movieId, value: score })
    toast(`Оценка ${score}/10 сохранена`)
  }

  const handleWatchlist = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (isInWatchlist && watchlistItem) {
      await removeFromWatchlist(watchlistItem.id)
      track('watchlist_remove', { movie_id: movieId })
      toast('Удалено из избранного', 'info')
    } else {
      await addToWatchlist({ movie_id: movieId })
      track('watchlist_add', { movie_id: movieId })
      toast('Добавлено в избранное')
    }
  }

  if (isLoading) return <MovieDetailSkeleton />
  if (!movie) return <div className={styles.loading}>Фильм не найден</div>

  const posterSrc = movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : '/poster-placeholder.png'
  const backdropSrc = movie.backdrop_path ? `${BACKDROP_BASE}${movie.backdrop_path}` : posterSrc

  return (
    <div className={styles.page}>
      <div className={styles.backdrop} style={{ backgroundImage: `url(${backdropSrc})` }}>
        <div className={styles.backdropOverlay} />
      </div>

      <div className={styles.content}>
        <div className={styles.main}>
          <div className={styles.poster}>
            <img src={posterSrc} alt={movie.title} />
          </div>

          <div className={styles.info}>
            <h1 className={styles.title}>{movie.title}</h1>
            {movie.original_title !== movie.title && (
              <p className={styles.originalTitle}>{movie.original_title}</p>
            )}

            <div className={styles.meta}>
              <span className={styles.metaBadge}>{movie.release_date?.slice(0, 4)}</span>
              <span className={`${styles.metaBadge} ${styles.tmdbBadge}`}>
                <StarFillIcon size={11} /> TMDB {movie.vote_average.toFixed(1)}
              </span>
              {movie.our_rating != null && (
                <span className={`${styles.metaBadge} ${styles.ourBadge}`}>
                  <StarFillIcon size={11} /> Наш {movie.our_rating.toFixed(1)}
                </span>
              )}
            </div>

            <div className={styles.genres}>
              {movie.genres?.map((g) => (
                <span key={g.id} className={styles.genre}>{g.name}</span>
              ))}
            </div>

            <p className={styles.overview}>{movie.overview}</p>

            {isAuthenticated && (
              <div className={styles.ratingBlock}>
                <p className={styles.ratingLabel}>Ваша оценка</p>
                <StarRating value={movie.user_rating} onChange={handleRate} isLoading={rating} />
              </div>
            )}

            <div className={styles.actions}>
              <button
                className={`${styles.watchlistBtn} ${isInWatchlist ? styles.watchlistBtnActive : ''} ${watchlistPending ? styles.watchlistBtnPending : ''}`}
                onClick={handleWatchlist}
                disabled={watchlistPending}
              >
                {isInWatchlist ? <HeartFillIcon size={16} /> : <HeartIcon size={16} />}
                {isInWatchlist ? 'В избранном' : 'В избранное'}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Трейлер</h2>
          <TrailerPlayer
            youtubeKey={movie.youtube_key}
            onPlay={() => track('trailer_play', { movie_id: movieId })}
          />
        </div>

        <CommentList movieId={movieId} />
      </div>
    </div>
  )
}

export default MovieDetailPage

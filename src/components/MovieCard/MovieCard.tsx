import { useNavigate } from 'react-router-dom'
import type { Movie } from '../../features/movies/types'
import { useAddToWatchlistMutation, useRemoveFromWatchlistMutation, useGetWatchlistQuery } from '../../features/watchlist/watchlistApi'
import { useAppSelector } from '../../app/hooks'
import { useMetrics } from '../../hooks/useMetrics'
import { HeartIcon, HeartFillIcon, StarFillIcon } from '../Icons/Icons'
import { useToast } from '../Toast/ToastProvider'
import styles from './MovieCard.module.css'

interface Props {
  movie: Movie
  showRating?: boolean
  onRecommendationClick?: () => void
}

const POSTER_BASE = 'https://image.tmdb.org/t/p/w300'

const MovieCard = ({ movie, showRating = false, onRecommendationClick }: Props) => {
  const navigate = useNavigate()
  const { track } = useMetrics()
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated)
  const { data: watchlist } = useGetWatchlistQuery(undefined, { skip: !isAuthenticated })
  const [addToWatchlist, { isLoading: addingWL }] = useAddToWatchlistMutation()
  const [removeFromWatchlist, { isLoading: removingWL }] = useRemoveFromWatchlistMutation()
  const watchlistPending = addingWL || removingWL

  const watchlistItem = watchlist?.find((w) => w.movie.id === movie.id)
  const isInWatchlist = !!watchlistItem

  const handleClick = () => {
    onRecommendationClick?.()
    navigate(`/movies/${movie.id}`)
  }

  const { toast } = useToast()

  const handleWatchlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isAuthenticated) { navigate('/login'); return }
    if (isInWatchlist && watchlistItem) {
      await removeFromWatchlist(watchlistItem.id)
      track('watchlist_remove', { movie_id: movie.id })
      toast('Удалено из избранного', 'info')
    } else {
      await addToWatchlist({ movie_id: movie.id })
      track('watchlist_add', { movie_id: movie.id })
      toast('Добавлено в избранное')
    }
  }

  const posterSrc = movie.poster_path
    ? `${POSTER_BASE}${movie.poster_path}`
    : '/poster-placeholder.png'

  return (
    <div
      className={styles.card}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      <div className={styles.posterWrap}>
        <img src={posterSrc} alt={movie.title} className={styles.poster} loading="lazy" />

        <div className={styles.overlay}>
          <button
            className={`${styles.heart} ${isInWatchlist ? styles.active : ''} ${watchlistPending ? styles.pending : ''}`}
            onClick={handleWatchlistToggle}
            disabled={watchlistPending}
            aria-label={isInWatchlist ? 'Убрать из избранного' : 'Добавить в избранное'}
          >
            {isInWatchlist
              ? <HeartFillIcon size={15} />
              : <HeartIcon size={15} />
            }
          </button>
        </div>

        <div className={styles.rating}>
          <StarFillIcon size={10} />
          <span>{movie.vote_average.toFixed(1)}</span>
        </div>
      </div>

      <div className={styles.info}>
        <p className={styles.title}>{movie.title}</p>
        <p className={styles.year}>{movie.release_date?.slice(0, 4)}</p>
        {showRating && movie.our_rating != null && (
          <p className={styles.ourRating}>
            <StarFillIcon size={10} />
            {movie.our_rating.toFixed(1)}
          </p>
        )}
      </div>
    </div>
  )
}

export default MovieCard

import type { Movie } from '../../features/movies/types'
import MovieCard from '../MovieCard/MovieCard'
import MovieCardSkeleton from '../MovieCardSkeleton/MovieCardSkeleton'
import styles from './MovieGrid.module.css'

interface Props {
  movies: Movie[]
  showRating?: boolean
  onRecommendationClick?: (index: number) => void
  isLoading?: boolean
  skeletonCount?: number
}

const MovieGrid = ({ movies, showRating, onRecommendationClick, isLoading, skeletonCount = 20 }: Props) => (
  <div className={styles.grid}>
    {isLoading
      ? Array.from({ length: skeletonCount }, (_, i) => <MovieCardSkeleton key={i} />)
      : movies.map((movie, i) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            showRating={showRating}
            onRecommendationClick={onRecommendationClick ? () => onRecommendationClick(i) : undefined}
          />
        ))
    }
  </div>
)

export default MovieGrid

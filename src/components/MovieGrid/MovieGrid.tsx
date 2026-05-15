import type { Movie } from '../../features/movies/types'
import MovieCard from '../MovieCard/MovieCard'
import styles from './MovieGrid.module.css'

interface Props {
  movies: Movie[]
  showRating?: boolean
  onRecommendationClick?: (index: number) => void
}

const MovieGrid = ({ movies, showRating, onRecommendationClick }: Props) => (
  <div className={styles.grid}>
    {movies.map((movie, i) => (
      <MovieCard
        key={movie.id}
        movie={movie}
        showRating={showRating}
        onRecommendationClick={onRecommendationClick ? () => onRecommendationClick(i) : undefined}
      />
    ))}
  </div>
)

export default MovieGrid

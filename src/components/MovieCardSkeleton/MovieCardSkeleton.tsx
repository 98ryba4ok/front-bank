import styles from './MovieCardSkeleton.module.css'

const MovieCardSkeleton = () => (
  <div className={styles.card}>
    <div className={styles.poster} />
    <div className={styles.info}>
      <div className={styles.title} />
      <div className={styles.year} />
    </div>
  </div>
)

export default MovieCardSkeleton

import styles from './MovieDetailSkeleton.module.css'

const MovieDetailSkeleton = () => (
  <div className={styles.page}>
    <div className={styles.backdrop} />
    <div className={styles.content}>
      <div className={styles.main}>
        <div className={styles.poster} />
        <div className={styles.info}>
          <div className={styles.title} />
          <div className={styles.subtitle} />
          <div className={styles.metaRow}>
            <div className={styles.badge} />
            <div className={styles.badge} />
            <div className={styles.badge} />
          </div>
          <div className={styles.genreRow}>
            <div className={styles.genre} />
            <div className={styles.genre} />
            <div className={styles.genre} />
          </div>
          <div className={styles.lines}>
            <div className={styles.line} />
            <div className={styles.line} />
            <div className={`${styles.line} ${styles.lineShort}`} />
          </div>
          <div className={styles.actionBtn} />
        </div>
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle} />
        <div className={styles.trailer} />
      </div>
    </div>
  </div>
)

export default MovieDetailSkeleton

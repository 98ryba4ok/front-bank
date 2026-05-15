import styles from './TrailerPlayer.module.css'

interface Props {
  youtubeKey: string | null
  onPlay?: () => void
}

const TrailerPlayer = ({ youtubeKey, onPlay }: Props) => {
  if (!youtubeKey) {
    return (
      <div className={styles.placeholder}>
        <span>Трейлер недоступен</span>
      </div>
    )
  }

  return (
    <div className={styles.wrapper}>
      <iframe
        className={styles.iframe}
        src={`https://www.youtube.com/embed/${youtubeKey}?autoplay=0&rel=0`}
        title="Трейлер"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={onPlay}
      />
    </div>
  )
}

export default TrailerPlayer

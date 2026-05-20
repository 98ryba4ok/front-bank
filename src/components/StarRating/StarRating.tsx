import { useState } from 'react'
import { StarFillIcon, StarIcon } from '../Icons/Icons'
import styles from './StarRating.module.css'

interface Props {
  value?: number
  max?: number
  onChange?: (score: number) => void
  readOnly?: boolean
  isLoading?: boolean
}

const StarRating = ({ value = 0, max = 10, onChange, readOnly = false, isLoading = false }: Props) => {
  const [hovered, setHovered] = useState<number | null>(null)
  const display = hovered ?? value

  return (
    <div className={`${styles.stars} ${isLoading ? styles.loading : ''}`} role="group" aria-label="Рейтинг">
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          className={`${styles.star} ${display >= star ? styles.active : ''}`}
          onMouseEnter={() => !readOnly && !isLoading && setHovered(star)}
          onMouseLeave={() => !readOnly && !isLoading && setHovered(null)}
          onClick={() => !readOnly && !isLoading && onChange?.(star)}
          disabled={readOnly || isLoading}
          aria-label={`${star} звезда`}
        >
          {display >= star
            ? <StarFillIcon size={18} />
            : <StarIcon size={18} />
          }
        </button>
      ))}
      {value > 0 && (
        <span className={styles.value}>{hovered ?? value}</span>
      )}
    </div>
  )
}

export default StarRating

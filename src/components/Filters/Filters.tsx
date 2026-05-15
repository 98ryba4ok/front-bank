import { useEffect, useState } from 'react'
import { useGetGenresQuery } from '../../features/movies/moviesApi'
import { SearchIcon } from '../Icons/Icons'
import styles from './Filters.module.css'

interface FiltersState {
  genre?: number
  year?: number
  rating_min?: number
  search?: string
}

interface Props {
  value: FiltersState
  onChange: (v: FiltersState) => void
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i)

const DEBOUNCE_MS = 400

const Filters = ({ value, onChange }: Props) => {
  const { data: genres = [] } = useGetGenresQuery()

  const [localSearch, setLocalSearch] = useState(value.search ?? '')
  const [localRating, setLocalRating] = useState(value.rating_min ?? 0)

  useEffect(() => {
    const t = setTimeout(() => {
      onChange({ ...value, search: localSearch || undefined })
    }, DEBOUNCE_MS)
    return () => clearTimeout(t)
  }, [localSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setTimeout(() => {
      onChange({ ...value, rating_min: localRating || undefined })
    }, DEBOUNCE_MS)
    return () => clearTimeout(t)
  }, [localRating]) // eslint-disable-line react-hooks/exhaustive-deps

  const hasActiveFilters = value.genre || value.year || localRating > 0 || localSearch

  const reset = () => {
    setLocalSearch('')
    setLocalRating(0)
    onChange({})
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.searchRow}>
        <div className={styles.searchWrap}>
          <SearchIcon size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Поиск фильмов..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          {localSearch && (
            <button className={styles.clearSearch} onClick={() => setLocalSearch('')}>✕</button>
          )}
        </div>
      </div>

      <div className={styles.filtersRow}>
        <select
          className={styles.select}
          value={value.genre ?? ''}
          onChange={(e) => onChange({ ...value, genre: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Все жанры</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>

        <select
          className={styles.select}
          value={value.year ?? ''}
          onChange={(e) => onChange({ ...value, year: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Любой год</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        <div className={styles.ratingWrap}>
          <span className={styles.ratingLabel}>
            Рейтинг от <strong>{localRating === 0 ? 'любой' : localRating.toFixed(1)}</strong>
          </span>
          <div className={styles.sliderWrap}>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={localRating}
              onChange={(e) => setLocalRating(Number(e.target.value))}
              className={styles.slider}
              style={{ '--pct': `${(localRating / 10) * 100}%` } as React.CSSProperties}
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button className={styles.resetBtn} onClick={reset}>Сбросить</button>
        )}
      </div>
    </div>
  )
}

export default Filters

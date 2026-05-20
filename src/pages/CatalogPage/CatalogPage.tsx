import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGetMoviesQuery } from '../../features/movies/moviesApi'
import { useMetrics } from '../../hooks/useMetrics'
import Filters from '../../components/Filters/Filters'
import MovieGrid from '../../components/MovieGrid/MovieGrid'
import { ChevronLeftIcon, ChevronRightIcon } from '../../components/Icons/Icons'
import styles from './CatalogPage.module.css'

interface FiltersState {
  genre?: number
  year?: number
  rating_min?: number
  search?: string
}

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { track } = useMetrics()

  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<FiltersState>({
    genre: searchParams.get('genre') ? Number(searchParams.get('genre')) : undefined,
    year: searchParams.get('year') ? Number(searchParams.get('year')) : undefined,
    rating_min: searchParams.get('rating_min') ? Number(searchParams.get('rating_min')) : undefined,
    search: searchParams.get('search') ?? undefined,
  })

  const { data, isLoading, isFetching } = useGetMoviesQuery({ ...filters, page })

  useEffect(() => {
    setPage(1) // eslint-disable-line react-hooks/set-state-in-effect
    const params: Record<string, string> = {}
    if (filters.genre) params.genre = String(filters.genre)
    if (filters.year) params.year = String(filters.year)
    if (filters.rating_min) params.rating_min = String(filters.rating_min)
    if (filters.search) params.search = filters.search
    setSearchParams(params, { replace: true })
    track('filter_apply')
  }, [filters]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (data && filters.search) {
      track('search_query', { value: data.count })
    }
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = data ? Math.ceil(data.count / 20) : 1

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Каталог фильмов</h1>
        <p className={styles.subheading}>Найдите что-нибудь интересное для вечера</p>
      </div>

      <Filters value={filters} onChange={setFilters} />

      {!isLoading && (
        <div className={styles.results}>
          <p className={styles.count}>
            Найдено: <strong>{data?.count ?? 0}</strong> фильмов
          </p>
        </div>
      )}

      <MovieGrid
        movies={isLoading || isFetching ? [] : data?.results ?? []}
        isLoading={isLoading || isFetching}
        skeletonCount={20}
        showRating
      />

      {totalPages > 1 && !isLoading && (
        <div className={styles.pagination}>
          <button
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => p - 1)}
            className={styles.pageBtn}
          >
            <ChevronLeftIcon size={15} /> Назад
          </button>
          <span className={styles.pageInfo}>{page} / {totalPages}</span>
          <button
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage((p) => p + 1)}
            className={styles.pageBtn}
          >
            Вперёд <ChevronRightIcon size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default CatalogPage

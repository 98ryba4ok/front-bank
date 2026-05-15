export interface Movie {
  id: number
  title: string
  original_title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  genres?: Genre[]
  youtube_key: string | null
  our_rating?: number
  user_rating?: number
}

export interface Genre {
  id: number
  name: string
}

export interface Comment {
  id: number
  username: string
  text: string
  created_at: string
}

export interface UserRating {
  score: number
}

export interface MoviesQuery {
  genre?: number
  year?: number
  rating_min?: number
  search?: string
  ordering?: string
  page?: number
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

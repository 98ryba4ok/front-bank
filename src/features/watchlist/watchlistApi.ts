import { createApi } from '@reduxjs/toolkit/query/react'
import type { Movie } from '../movies/types'
import { baseQueryWithReauth } from '../../utils/baseQuery'

interface WatchlistItem {
  id: number
  movie: Movie
  added_at: string
}

export const watchlistApi = createApi({
  reducerPath: 'watchlistApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Watchlist'],
  endpoints: (builder) => ({
    getWatchlist: builder.query<WatchlistItem[], void>({
      query: () => '/watchlist/',
      providesTags: ['Watchlist'],
    }),
    addToWatchlist: builder.mutation<WatchlistItem, { movie_id: number }>({
      query: (body) => ({ url: '/watchlist/', method: 'POST', body }),
      invalidatesTags: ['Watchlist'],
    }),
    removeFromWatchlist: builder.mutation<void, number>({
      query: (id) => ({ url: `/watchlist/${id}/`, method: 'DELETE' }),
      invalidatesTags: ['Watchlist'],
    }),
  }),
})

export const {
  useGetWatchlistQuery,
  useAddToWatchlistMutation,
  useRemoveFromWatchlistMutation,
} = watchlistApi

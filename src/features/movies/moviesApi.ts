import { createApi } from '@reduxjs/toolkit/query/react'
import type { Movie, Genre, Comment, MoviesQuery, PaginatedResponse } from './types'
import { baseQueryWithReauth } from '../../utils/baseQuery'

export const moviesApi = createApi({
  reducerPath: 'moviesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Movie', 'Comment', 'Watchlist', 'Rating'],
  endpoints: (builder) => ({
    getMovies: builder.query<PaginatedResponse<Movie>, MoviesQuery>({
      query: (params) => ({ url: '/movies/', params }),
      providesTags: ['Movie'],
    }),
    getMovie: builder.query<Movie, number>({
      query: (id) => `/movies/${id}/`,
      providesTags: (_result, _err, id) => [{ type: 'Movie', id }],
    }),
    getMovieComments: builder.query<Comment[], number>({
      query: (movieId) => `/movies/${movieId}/comments/`,
      providesTags: (_result, _err, movieId) => [{ type: 'Comment', id: movieId }],
    }),
    addComment: builder.mutation<Comment, { movieId: number; text: string }>({
      query: ({ movieId, text }) => ({
        url: `/movies/${movieId}/comments/`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: (_result, _err, { movieId }) => [{ type: 'Comment', id: movieId }],
    }),
    rateMovie: builder.mutation<{ score: number }, { movieId: number; score: number }>({
      query: ({ movieId, score }) => ({
        url: `/movies/${movieId}/rate/`,
        method: 'POST',
        body: { score },
      }),
      invalidatesTags: (_result, _err, { movieId }) => [{ type: 'Movie', id: movieId }],
    }),
    getTrending: builder.query<Movie[], void>({
      query: () => '/movies/trending/',
    }),
    getGenres: builder.query<Genre[], void>({
      query: () => '/genres/',
    }),
    getRecommendations: builder.query<Movie[], void>({
      query: () => '/recommendations/',
      providesTags: ['Movie'],
    }),
    getHistory: builder.query<Movie[], void>({
      query: () => '/history/',
    }),
  }),
})

export const {
  useGetMoviesQuery,
  useGetMovieQuery,
  useGetMovieCommentsQuery,
  useAddCommentMutation,
  useRateMovieMutation,
  useGetTrendingQuery,
  useGetGenresQuery,
  useGetRecommendationsQuery,
  useGetHistoryQuery,
} = moviesApi

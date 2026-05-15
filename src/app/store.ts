import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import chatReducer from '../features/chat/chatSlice'
import { moviesApi } from '../features/movies/moviesApi'
import { watchlistApi } from '../features/watchlist/watchlistApi'
import { authApi } from '../features/auth/authApi'

const preloadedAuth = (() => {
  try {
    const accessToken = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')
    const userRaw = localStorage.getItem('user')
    if (accessToken && userRaw) {
      return {
        auth: {
          accessToken,
          refreshToken,
          user: JSON.parse(userRaw),
          isAuthenticated: true,
        },
      }
    }
  } catch {
    // ignore
  }
  return undefined
})()

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    [moviesApi.reducerPath]: moviesApi.reducer,
    [watchlistApi.reducerPath]: watchlistApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  preloadedState: preloadedAuth,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      moviesApi.middleware,
      watchlistApi.middleware,
      authApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

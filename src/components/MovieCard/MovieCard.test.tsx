import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../../features/auth/authSlice'
import { moviesApi } from '../../features/movies/moviesApi'
import { watchlistApi } from '../../features/watchlist/watchlistApi'
import chatReducer from '../../features/chat/chatSlice'
import { ToastProvider } from '../Toast/ToastProvider'
import MovieCard from './MovieCard'
import type { Movie } from '../../features/movies/types'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      chat: chatReducer,
      [moviesApi.reducerPath]: moviesApi.reducer,
      [watchlistApi.reducerPath]: watchlistApi.reducer,
    },
    middleware: (g) => g().concat(moviesApi.middleware, watchlistApi.middleware),
  })

const mockMovie: Movie = {
  id: 42,
  title: 'Тестовый фильм',
  original_title: 'Test Movie',
  overview: 'Описание',
  poster_path: '/test.jpg',
  backdrop_path: null,
  release_date: '2023-05-01',
  vote_average: 7.5,
  vote_count: 1000,
  genre_ids: [],
  youtube_key: null,
}

const renderCard = (movie = mockMovie) => {
  const store = makeStore()
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <ToastProvider>
          <MovieCard movie={movie} />
        </ToastProvider>
      </MemoryRouter>
    </Provider>,
  )
}

describe('MovieCard', () => {
  beforeEach(() => mockNavigate.mockClear())

  it('рендерит название фильма', () => {
    renderCard()
    expect(screen.getByText('Тестовый фильм')).toBeInTheDocument()
  })

  it('рендерит постер с правильным src', () => {
    renderCard()
    const img = screen.getByAltText('Тестовый фильм') as HTMLImageElement
    expect(img.src).toContain('/test.jpg')
  })

  it('показывает placeholder если нет постера', () => {
    renderCard({ ...mockMovie, poster_path: null })
    const img = screen.getByAltText('Тестовый фильм') as HTMLImageElement
    expect(img.src).toContain('poster-placeholder.png')
  })

  it('навигирует на /movies/:id при клике', () => {
    renderCard()
    const card = screen.getAllByRole('button')[0]
    fireEvent.click(card)
    expect(mockNavigate).toHaveBeenCalledWith('/movies/42')
  })
})

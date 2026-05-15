import authReducer, { setCredentials, logout } from './authSlice'
import type { AuthState } from './types'

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
}

const mockUser = { id: 1, email: 'test@example.com', username: 'testuser' }

describe('authSlice', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('начальное состояние корректное', () => {
    const state = authReducer(undefined, { type: '@@INIT' })
    expect(state).toEqual(initialState)
  })

  it('setCredentials устанавливает пользователя и токен', () => {
    const state = authReducer(
      initialState,
      setCredentials({ user: mockUser, access: 'access-token', refresh: 'refresh-token' }),
    )
    expect(state.user).toEqual(mockUser)
    expect(state.accessToken).toBe('access-token')
    expect(state.refreshToken).toBe('refresh-token')
    expect(state.isAuthenticated).toBe(true)
  })

  it('setCredentials сохраняет токен в localStorage', () => {
    authReducer(
      initialState,
      setCredentials({ user: mockUser, access: 'access-token', refresh: 'refresh-token' }),
    )
    expect(localStorage.getItem('accessToken')).toBe('access-token')
  })

  it('logout очищает state', () => {
    const authenticatedState: AuthState = {
      user: mockUser,
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      isAuthenticated: true,
    }
    const state = authReducer(authenticatedState, logout())
    expect(state.user).toBeNull()
    expect(state.accessToken).toBeNull()
    expect(state.isAuthenticated).toBe(false)
  })

  it('logout очищает localStorage', () => {
    localStorage.setItem('accessToken', 'access-token')
    authReducer(
      { user: mockUser, accessToken: 'access-token', refreshToken: 'refresh-token', isAuthenticated: true },
      logout(),
    )
    expect(localStorage.getItem('accessToken')).toBeNull()
  })

  it('isAuthenticated true когда есть токен', () => {
    const state = authReducer(
      initialState,
      setCredentials({ user: mockUser, access: 'token', refresh: 'r' }),
    )
    expect(state.isAuthenticated).toBe(true)
  })
})

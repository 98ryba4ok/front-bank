import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { RootState } from '../app/store'
import { setCredentials, logout } from '../features/auth/authSlice'
import { VITE_API_URL } from '../config'

const rawBase = fetchBaseQuery({
  baseUrl: `${VITE_API_URL}/api`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBase(args, api, extraOptions)

  if (result.error?.status === 401) {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) {
      const refreshResult = await rawBase(
        { url: '/auth/refresh/', method: 'POST', body: { refresh: refreshToken } },
        api,
        extraOptions,
      )

      if (refreshResult.data) {
        const { access } = refreshResult.data as { access: string }
        const state = api.getState() as RootState
        localStorage.setItem('accessToken', access)
        api.dispatch(setCredentials({
          user: state.auth.user!,
          access,
          refresh: refreshToken,
        }))
        result = await rawBase(args, api, extraOptions)
      } else {
        api.dispatch(logout())
      }
    } else {
      api.dispatch(logout())
    }
  }

  return result
}

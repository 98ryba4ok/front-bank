import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { LoginRequest, RegisterRequest, AuthResponse } from './types'
import { VITE_API_URL } from '../../config'

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: `${VITE_API_URL}/api` }),
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({ url: '/auth/login/', method: 'POST', body }),
    }),
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (body) => ({ url: '/auth/register/', method: 'POST', body }),
    }),
  }),
})

export const { useLoginMutation, useRegisterMutation } = authApi

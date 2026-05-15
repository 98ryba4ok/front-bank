import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authApi } from '../../features/auth/authApi'
import { setCredentials } from '../../features/auth/authSlice'
import { useAppDispatch } from '../../app/hooks'
import { FilmIcon, EyeIcon, EyeOffIcon } from '../../components/Icons/Icons'
import styles from './LoginPage.module.css'

type Tab = 'login' | 'register'

const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

const parseError = (err: unknown): string => {
  const data = (err as { data?: Record<string, unknown> })?.data
  if (!data) return 'Что-то пошло не так. Попробуйте ещё раз.'
  if (typeof data.detail === 'string') return data.detail
  const first = Object.values(data)[0]
  if (Array.isArray(first)) return first[0] as string
  return 'Что-то пошло не так. Попробуйте ещё раз.'
}

const LoginPage = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; username?: string; password?: string }>({})

  const [login, { isLoading: loggingIn }] = authApi.useLoginMutation()
  const [register, { isLoading: registering }] = authApi.useRegisterMutation()
  const isLoading = loggingIn || registering

  const validate = () => {
    const errors: typeof fieldErrors = {}
    if (!validateEmail(email)) errors.email = 'Введите корректный email'
    if (tab === 'register' && username.trim().length < 3) errors.username = 'Минимум 3 символа'
    if (password.length < 8) errors.password = 'Минимум 8 символов'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    try {
      const result =
        tab === 'login'
          ? await login({ email, password }).unwrap()
          : await register({ email, username, password }).unwrap()
      dispatch(setCredentials({ user: result.user, access: result.access, refresh: result.refresh }))
      navigate(from, { replace: true })
    } catch (err) {
      setError(parseError(err))
    }
  }

  const switchTab = (t: Tab) => {
    setTab(t)
    setError(null)
    setFieldErrors({})
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}><FilmIcon size={36} /></div>
          <h1 className={styles.heading}>CineFind</h1>
        </div>
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'login' ? styles.active : ''}`} onClick={() => switchTab('login')}>
            Войти
          </button>
          <button className={`${styles.tab} ${tab === 'register' ? styles.active : ''}`} onClick={() => switchTab('register')}>
            Зарегистрироваться
          </button>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <input
              className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: undefined })) }}
            />
            {fieldErrors.email && <span className={styles.fieldError}>{fieldErrors.email}</span>}
          </div>

          {tab === 'register' && (
            <div className={styles.field}>
              <input
                className={`${styles.input} ${fieldErrors.username ? styles.inputError : ''}`}
                type="text"
                placeholder="Имя пользователя"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setFieldErrors(p => ({ ...p, username: undefined })) }}
              />
              {fieldErrors.username && <span className={styles.fieldError}>{fieldErrors.username}</span>}
            </div>
          )}

          <div className={styles.field}>
            <div className={styles.passwordWrap}>
              <input
                className={`${styles.input} ${fieldErrors.password ? styles.inputError : ''}`}
                type={showPassword ? 'text' : 'password'}
                placeholder="Пароль"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })) }}
              />
              <button type="button" className={styles.eyeBtn} onClick={() => setShowPassword(v => !v)} tabIndex={-1}>
                {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
              </button>
            </div>
            {fieldErrors.password && <span className={styles.fieldError}>{fieldErrors.password}</span>}
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submit} disabled={isLoading}>
            {isLoading ? 'Загрузка...' : tab === 'login' ? 'Войти' : 'Создать аккаунт'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage

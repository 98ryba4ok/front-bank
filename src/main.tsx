import * as Sentry from '@sentry/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import { store } from './app/store'
import router from './app/router'
import './index.css'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 0.2,
  environment: import.meta.env.MODE,
})

// eslint-disable-next-line react-refresh/only-export-components
const ErrorPage = () => (
  <div style={{ textAlign: 'center', padding: '80px 20px', color: '#eee', background: '#0a0a1a', minHeight: '100vh' }}>
    <h1>Что-то пошло не так</h1>
    <button onClick={() => window.location.reload()} style={{ marginTop: 20 }}>
      Перезагрузить
    </button>
  </div>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Sentry.ErrorBoundary fallback={<ErrorPage />}>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </Sentry.ErrorBoundary>
  </StrictMode>,
)

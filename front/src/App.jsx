import { lazy, Suspense, useState } from 'react'
import LoginForm from './components/auth/LoginForm.jsx'
import OrderFlowMark from './components/brand/OrderFlowMark.jsx'
import { login } from './services/authService.js'
import './App.css'

const OrdersPage = lazy(() => import('./components/orders/OrdersPage.jsx'))

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('orderflow.token'))
  const [status, setStatus] = useState('')

  async function handleLogin(credentials) {
    setStatus('')

    const session = await login(credentials)
    sessionStorage.setItem('orderflow.token', session.token)
    setToken(session.token)
  }

  function handleLogout() {
    sessionStorage.removeItem('orderflow.token')
    setToken(null)
    setStatus('')
  }

  if (token) return <Suspense fallback={<main className="app-loading" aria-live="polite">Cargando pedidos…</main>}><OrdersPage token={token} onLogout={handleLogout} /></Suspense>

  return (
    <main className="login-shell">
      <section className="brand-panel" aria-label="Acerca de OrderFlow">
        <a className="brand" href="/" aria-label="OrderFlow, inicio">
          <OrderFlowMark />
          <span>OrderFlow</span>
        </a>

        <div className="brand-content">
          <div className="workflow-card" aria-hidden="true">
            <div className="workflow-card__top">
              <span /><span /><span />
              <i />
            </div>
            <div className="workflow-card__body">
              <div className="workflow-nodes">
                <div className="workflow-node workflow-node--active">
                  <b /><i /><i />
                </div>
                <div className="workflow-node workflow-node--selected">
                  <b /><i /><i />
                </div>
              </div>
              <div className="workflow-row"><i /><i /><b /></div>
              <div className="workflow-row workflow-row--last"><i /><i /><b /></div>
            </div>
          </div>
          <div className="brand-copy">
            <h1>Gestiona tus pedidos<br />de forma inteligente</h1>
            <p>Centraliza, organiza y controla tus operaciones desde una sola plataforma.</p>
          </div>
        </div>
      </section>

      <section className="form-panel" aria-label="Inicio de sesión">
        <div className="form-panel__glow" aria-hidden="true" />
        <div className="login-content">
          <header className="login-heading">
            <h2>Bienvenido de nuevo</h2>
            <p>Ingresa tus credenciales para continuar</p>
          </header>
          <LoginForm onSubmit={handleLogin} />
          <div className="security-note">
            <span className="security-note__message">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 16 5v4.2c0 3.8-2.4 6.5-6 8.3-3.6-1.8-6-4.5-6-8.3V5l6-2.5Z" /><path d="m7.5 9.8 1.7 1.7 3.5-3.7" /></svg>
              Conexión segura cifrada · JWT
            </span>
            <span>v1.0</span>
          </div>
          <p className="form-status" role="status" aria-live="polite">{status}</p>
        </div>
      </section>
    </main>
  )
}

export default App

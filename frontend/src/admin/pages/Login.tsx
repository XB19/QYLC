import { useState, type FormEvent } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { ApiError } from '../../api/client'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Login() {
  useDocumentTitle('Connexion — Espace organisateur')
  const { user, isLoading, login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!isLoading && user?.authenticated) {
    return <Navigate to="/organisateur" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await login(username, password)
      navigate('/organisateur')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Une erreur est survenue.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-body admin-login-page">
      <main className="admin-main">
        <div className="container">
          <div className="admin-login-wrap">
            <div className="admin-login-card">
              <img src="/images/logo.png" alt="QYLC" className="admin-login-logo" />

              <h1>Espace organisateur</h1>
              <p>Connectez-vous pour consulter les candidatures et les messages reçus.</p>

              {error && (
                <div className="alert alert-error">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="username">Identifiant</label>
                  <input
                    id="username" name="username" type="text"
                    value={username} onChange={(e) => setUsername(e.target.value)} required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Mot de passe</label>
                  <input
                    id="password" name="password" type="password"
                    value={password} onChange={(e) => setPassword(e.target.value)} required
                  />
                </div>

                <button type="submit" className="btn-primary admin-login-submit" disabled={submitting}>
                  {submitting ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>

              <Link to="/" className="admin-login-back">
                <i className="fa-solid fa-arrow-left"></i> Retour au site
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

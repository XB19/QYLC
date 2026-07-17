import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { useMainEffects } from '../hooks/useMainEffects'

export default function AdminLayout() {
  useMainEffects()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/organisateur/connexion')
  }

  return (
    <div className="admin-body">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <NavLink to="/organisateur" end className="admin-logo">
            <img src="/images/logo.png" alt="QYLC" />
            <span>Espace organisateur</span>
          </NavLink>

          <nav className="admin-nav">
            <NavLink to="/organisateur" end>Tableau de bord</NavLink>
            <NavLink to="/organisateur/candidatures">Candidatures</NavLink>
            <NavLink to="/organisateur/messages">Messages</NavLink>
          </nav>

          <div className="admin-user">
            <span>
              <i className="fa-solid fa-circle-user"></i>
              {user?.full_name || user?.username}
            </span>
            <button type="button" className="admin-logout" title="Se déconnecter" onClick={handleLogout}>
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

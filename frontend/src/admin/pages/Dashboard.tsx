import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { fetchDashboard } from '../../api/dashboard'
import type { DashboardData } from '../../api/types'
import StatusPill from '../../components/StatusPill'
import { STATUS_CHOICES } from '../../content/formChoices'

const statusLabel = (status: string) =>
  STATUS_CHOICES.find(([value]) => value === status)?.[1] || status

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
  useDocumentTitle('Tableau de bord — Espace organisateur')
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    fetchDashboard().then(setData)
  }, [])

  if (!data) return null

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble de l'édition en cours.</p>
        </div>

        {data.unread_messages > 0 && (
          <Link to="/organisateur/messages" className="admin-alert-pill">
            <i className="fa-solid fa-envelope"></i>
            {data.unread_messages} message{data.unread_messages > 1 ? 's' : ''} non lu{data.unread_messages > 1 ? 's' : ''}
          </Link>
        )}
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon"><i className="fa-solid fa-folder-open"></i></div>
          <span className="counter admin-stat-value" data-target={data.stats.total}>0</span>
          <span className="admin-stat-label">Candidatures reçues</span>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon"><i className="fa-solid fa-inbox"></i></div>
          <span className="counter admin-stat-value" data-target={data.stats.recue}>0</span>
          <span className="admin-stat-label">À traiter</span>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon"><i className="fa-solid fa-list-check"></i></div>
          <span className="counter admin-stat-value" data-target={data.stats.preselection}>0</span>
          <span className="admin-stat-label">En présélection</span>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon"><i className="fa-solid fa-star"></i></div>
          <span className="counter admin-stat-value" data-target={data.stats.finaliste}>0</span>
          <span className="admin-stat-label">Finalistes</span>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon"><i className="fa-solid fa-trophy"></i></div>
          <span className="counter admin-stat-value" data-target={data.stats.laureat}>0</span>
          <span className="admin-stat-label">Lauréats</span>
        </div>
      </div>

      <div className="admin-card">
        <h3>Répartition par pôle stratégique</h3>

        <div className="admin-axis-breakdown">
          {data.by_axis.map((item) => (
            <div className="admin-axis-row" key={item.axis_slug}>
              <span className="admin-axis-name">{item.axis_label}</span>
              <div className="admin-axis-bar">
                <div
                  className="admin-axis-bar-fill"
                  style={{ width: `${data.stats.total ? (item.count / data.stats.total) * 100 : 0}%` }}
                />
              </div>
              <span className="admin-axis-count">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-two-col">
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Dernières candidatures</h3>
            <Link to="/organisateur/candidatures">Voir tout <i className="fa-solid fa-arrow-right"></i></Link>
          </div>

          {data.recent_candidatures.length > 0 ? (
            <ul className="admin-mini-list">
              {data.recent_candidatures.map((c) => (
                <li key={c.id}>
                  <Link to={`/organisateur/candidatures/${c.id}`}>
                    <span className="admin-mini-title">{c.project_title}</span>
                    <span className="admin-mini-meta">{c.full_name} — {formatDate(c.created_at)}</span>
                  </Link>
                  <StatusPill status={c.status} label={statusLabel(c.status)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty">Aucune candidature pour le moment.</p>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Derniers messages</h3>
            <Link to="/organisateur/messages">Voir tout <i className="fa-solid fa-arrow-right"></i></Link>
          </div>

          {data.recent_messages.length > 0 ? (
            <ul className="admin-mini-list">
              {data.recent_messages.map((m) => (
                <li key={m.id}>
                  <Link to={`/organisateur/messages/${m.id}`}>
                    <span className="admin-mini-title">{m.subject}</span>
                    <span className="admin-mini-meta">{m.full_name} — {formatDate(m.created_at)}</span>
                  </Link>
                  {!m.is_read && <span className="status-pill next">Nouveau</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty">Aucun message pour le moment.</p>
          )}
        </div>
      </div>
    </>
  )
}

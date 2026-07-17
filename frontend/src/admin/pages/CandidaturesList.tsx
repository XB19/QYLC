import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { fetchCandidatures } from '../../api/candidatures'
import type { CandidatureListItem, Paginated } from '../../api/types'
import { AXES } from '../../content/axes'
import { STATUS_CHOICES } from '../../content/formChoices'
import StatusPill from '../../components/StatusPill'

const PAGE_SIZE = 15

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function CandidaturesList() {
  useDocumentTitle('Candidatures — Espace organisateur')
  const [searchParams, setSearchParams] = useSearchParams()

  const q = searchParams.get('q') || ''
  const axis = searchParams.get('axis') || ''
  const status = searchParams.get('status') || ''
  const page = Number(searchParams.get('page') || '1')

  const [qInput, setQInput] = useState(q)
  const [data, setData] = useState<Paginated<CandidatureListItem> | null>(null)

  useEffect(() => {
    fetchCandidatures({ q, axis, status, page }).then(setData)
  }, [q, axis, status, page])

  function applyFilters(next: Partial<{ q: string; axis: string; status: string }>) {
    const params: Record<string, string> = { q, axis, status, ...next }
    Object.keys(params).forEach((key) => { if (!params[key]) delete params[key] })
    setSearchParams(params)
  }

  function goToPage(n: number) {
    const params: Record<string, string> = { q, axis, status, page: String(n) }
    Object.keys(params).forEach((key) => { if (!params[key]) delete params[key] })
    setSearchParams(params)
  }

  const hasFilters = Boolean(q || axis || status)
  const numPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Candidatures</h1>
          <p>{data?.count ?? 0} candidature{(data?.count ?? 0) > 1 ? 's' : ''} trouvée{(data?.count ?? 0) > 1 ? 's' : ''}.</p>
        </div>
      </div>

      <form
        className="admin-filter-bar"
        onSubmit={(e) => { e.preventDefault(); applyFilters({ q: qInput }) }}
      >
        <input
          type="text" name="q" value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Rechercher un projet, un nom, un email..."
        />

        <select value={axis} onChange={(e) => applyFilters({ axis: e.target.value })}>
          <option value="">Tous les pôles</option>
          {AXES.map((axe) => <option key={axe.slug} value={axe.slug}>{axe.title}</option>)}
        </select>

        <select value={status} onChange={(e) => applyFilters({ status: e.target.value })}>
          <option value="">Tous les statuts</option>
          {STATUS_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>

        <button type="submit" className="btn-primary">Filtrer</button>

        {hasFilters && (
          <button
            type="button" className="admin-filter-reset"
            onClick={() => { setQInput(''); setSearchParams({}) }}
          >
            Réinitialiser
          </button>
        )}
      </form>

      <div className="admin-card">
        {data && data.results.length > 0 ? (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Projet</th><th>Porteur</th><th>Pôle</th><th>Édition</th>
                    <th>Statut</th><th>Reçue le</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((c) => (
                    <tr key={c.id}>
                      <td>{c.project_title}</td>
                      <td>{c.full_name}</td>
                      <td>{c.axis_display}</td>
                      <td>{c.edition}</td>
                      <td><StatusPill status={c.status} label={c.status_display} /></td>
                      <td>{formatDate(c.created_at)}</td>
                      <td>
                        <Link to={`/organisateur/candidatures/${c.id}`} className="admin-row-link">
                          Voir <i className="fa-solid fa-chevron-right"></i>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {numPages > 1 && (
              <div className="admin-pagination">
                {page > 1 && (
                  <button type="button" onClick={() => goToPage(page - 1)}>
                    <i className="fa-solid fa-chevron-left"></i>
                  </button>
                )}
                <span>Page {page} / {numPages}</span>
                {page < numPages && (
                  <button type="button" onClick={() => goToPage(page + 1)}>
                    <i className="fa-solid fa-chevron-right"></i>
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="admin-empty">Aucune candidature ne correspond à ces critères.</p>
        )}
      </div>
    </>
  )
}

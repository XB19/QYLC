import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { fetchMessages } from '../../api/contact'
import type { ContactMessageListItem, Paginated } from '../../api/types'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function MessagesList() {
  useDocumentTitle('Messages — Espace organisateur')
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get('page') || '1')

  const [data, setData] = useState<(Paginated<ContactMessageListItem> & { unread_count: number }) | null>(null)

  useEffect(() => {
    fetchMessages(page).then(setData)
  }, [page])

  const numPages = data ? Math.ceil(data.count / 15) : 1

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Messages de contact</h1>
          <p>
            {data?.count ?? 0} message{(data?.count ?? 0) > 1 ? 's' : ''} reçu{(data?.count ?? 0) > 1 ? 's' : ''},
            {' '}dont {data?.unread_count ?? 0} non lu{(data?.unread_count ?? 0) > 1 ? 's' : ''}.
          </p>
        </div>
      </div>

      <div className="admin-card">
        {data && data.results.length > 0 ? (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th></th><th>Sujet</th><th>De</th><th>Email</th><th>Reçu le</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((m) => (
                    <tr key={m.id} className={!m.is_read ? 'admin-row-unread' : ''}>
                      <td>{!m.is_read && <span className="admin-dot"></span>}</td>
                      <td>{m.subject}</td>
                      <td>{m.full_name}</td>
                      <td>{m.email}</td>
                      <td>{formatDate(m.created_at)}</td>
                      <td>
                        <Link to={`/organisateur/messages/${m.id}`} className="admin-row-link">
                          Lire <i className="fa-solid fa-chevron-right"></i>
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
                  <button type="button" onClick={() => setSearchParams({ page: String(page - 1) })}>
                    <i className="fa-solid fa-chevron-left"></i>
                  </button>
                )}
                <span>Page {page} / {numPages}</span>
                {page < numPages && (
                  <button type="button" onClick={() => setSearchParams({ page: String(page + 1) })}>
                    <i className="fa-solid fa-chevron-right"></i>
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="admin-empty">Aucun message pour le moment.</p>
        )}
      </div>
    </>
  )
}

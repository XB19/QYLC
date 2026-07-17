import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { fetchMessageDetail, markMessageRead } from '../../api/contact'
import type { ContactMessageDetail as ContactMessageDetailType } from '../../api/types'

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function MessageDetail() {
  const { pk } = useParams()
  const [message, setMessage] = useState<ContactMessageDetailType | null>(null)

  useDocumentTitle(message ? message.subject : undefined)

  useEffect(() => {
    if (!pk) return
    fetchMessageDetail(Number(pk)).then((m) => {
      setMessage(m)
      if (!m.is_read) markMessageRead(Number(pk)).then(setMessage)
    })
  }, [pk])

  if (!message) return null

  return (
    <>
      <Link to="/organisateur/messages" className="back-link">
        <i className="fa-solid fa-arrow-left"></i> Tous les messages
      </Link>

      <div className="admin-page-header">
        <div>
          <h1>{message.subject}</h1>
          <p>Reçu le {formatDateTime(message.created_at)}</p>
        </div>
      </div>

      <div className="admin-card admin-message-card">
        <dl className="admin-detail-list">
          <div><dt>De</dt><dd>{message.full_name}</dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${message.email}`}>{message.email}</a></dd></div>
        </dl>

        <h4>Message</h4>
        <p className="admin-message-body" style={{ whiteSpace: 'pre-line' }}>{message.message}</p>

        <a href={`mailto:${message.email}?subject=Re: ${message.subject}`} className="btn-primary">
          <i className="fa-solid fa-reply"></i> Répondre par email
        </a>
      </div>
    </>
  )
}

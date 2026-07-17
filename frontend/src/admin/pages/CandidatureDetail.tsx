import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { fetchCandidatureDetail, reviewCandidature } from '../../api/candidatures'
import type { CandidatureDetail as CandidatureDetailType, CandidatureStatus } from '../../api/types'
import StatusPill from '../../components/StatusPill'
import { STATUS_CHOICES, RANK_CHOICES } from '../../content/formChoices'
import { showToast } from '../../lib/pageEffects'

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function CandidatureDetail() {
  const { pk } = useParams()
  const [candidature, setCandidature] = useState<CandidatureDetailType | null>(null)
  const [status, setStatus] = useState<CandidatureStatus>('recue')
  const [rank, setRank] = useState<number | ''>('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  useDocumentTitle(candidature ? `${candidature.project_title} — Espace organisateur` : undefined)

  useEffect(() => {
    if (!pk) return
    fetchCandidatureDetail(Number(pk)).then((c) => {
      setCandidature(c)
      setStatus(c.status)
      setRank(c.rank ?? '')
    })
  }, [pk])

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    setPhoto(e.target.files?.[0] || null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!pk) return
    setSaving(true)
    try {
      const updated = await reviewCandidature(Number(pk), { status, rank, photo })
      setCandidature(updated)
      setPhoto(null)
      showToast('La candidature a bien été mise à jour.', 'success')
    } finally {
      setSaving(false)
    }
  }

  if (!candidature) return null

  return (
    <>
      <Link to="/organisateur/candidatures" className="back-link">
        <i className="fa-solid fa-arrow-left"></i> Toutes les candidatures
      </Link>

      <div className="admin-page-header">
        <div>
          <h1>{candidature.project_title}</h1>
          <p>Soumis par {candidature.full_name} — {candidature.axis_display} — {candidature.edition}ᵉ édition</p>
        </div>
        <StatusPill status={candidature.status} label={candidature.status_display} />
      </div>

      <div className="admin-two-col">
        <div className="admin-card">
          <h3>Porteur de projet</h3>
          <dl className="admin-detail-list">
            <div><dt>Nom complet</dt><dd>{candidature.full_name}</dd></div>
            <div><dt>Âge</dt><dd>{candidature.age} ans</dd></div>
            <div><dt>Genre</dt><dd>{candidature.gender_display}</dd></div>
            <div><dt>Téléphone</dt><dd>{candidature.phone}</dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${candidature.email}`}>{candidature.email}</a></dd></div>
            <div><dt>Ville</dt><dd>{candidature.city}</dd></div>
            <div><dt>Zone</dt><dd>{candidature.zone_display}</dd></div>
            {candidature.compassion_center && (
              <div><dt>Centre Compassion / CDEJ</dt><dd>{candidature.compassion_center}</dd></div>
            )}
          </dl>

          <h3>Projet</h3>
          <dl className="admin-detail-list">
            <div><dt>Pôle stratégique</dt><dd>{candidature.axis_display}</dd></div>
            <div><dt>Type de candidature</dt><dd>{candidature.participation_type_display}</dd></div>
            {candidature.team_members && (
              <div><dt>Membres de l'équipe</dt><dd style={{ whiteSpace: 'pre-line' }}>{candidature.team_members}</dd></div>
            )}
            <div><dt>Bénéficiaires estimés</dt><dd>{candidature.beneficiaries_count}</dd></div>
          </dl>

          <h4>Problème identifié</h4>
          <p style={{ whiteSpace: 'pre-line' }}>{candidature.problem_statement}</p>

          <h4>Solution proposée</h4>
          <p style={{ whiteSpace: 'pre-line' }}>{candidature.proposed_solution}</p>

          <h3>Pièces jointes</h3>
          <div className="admin-attachments">
            <a href={candidature.video_link} target="_blank" rel="noopener" className="admin-attachment">
              <i className="fa-solid fa-video"></i> Vidéo de présentation
            </a>
            {candidature.project_file && (
              <a href={candidature.project_file} target="_blank" rel="noopener" className="admin-attachment">
                <i className="fa-solid fa-file-pdf"></i> Dossier de projet
              </a>
            )}
          </div>
        </div>

        <div className="admin-card admin-sidebar">
          <h3>Traitement de la candidature</h3>

          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="form-group">
              <label htmlFor="status">Statut</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value as CandidatureStatus)}>
                {STATUS_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="rank">Rang (si primé)</label>
              <select
                id="rank" value={rank}
                onChange={(e) => setRank(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">---------</option>
                {RANK_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="photo">Photo du lauréat</label>
              {candidature.photo && (
                <img src={candidature.photo} alt={candidature.full_name} className="admin-current-photo" />
              )}
              <input id="photo" type="file" accept="image/*" onChange={handlePhotoChange} />
              <span className="help-text">Utilisée sur la page Lauréats si le statut est "Lauréat".</span>
            </div>

            <button type="submit" className="btn-primary apply-submit" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </form>

          <p className="admin-received-date">
            <i className="fa-regular fa-clock"></i>
            Reçue le {formatDateTime(candidature.created_at)}
          </p>
        </div>
      </div>
    </>
  )
}

import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PHASES } from '../content/phases'
import { PRESELECTION_CRITERIA, PITCH_CRITERIA } from '../content/criteria'
import { buildCalendar } from '../content/calendar'

function formatDate(date: Date) {
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Process() {
  useDocumentTitle('Processus & Calendrier')
  const calendar = useMemo(() => buildCalendar(), [])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Processus
          </div>
          <h1>Comment se déroule le challenge ?</h1>
          <p>
            De l'appel à candidatures à la grande finale, découvrez les grandes étapes,
            le calendrier détaillé et les critères d'évaluation de l'édition 2026.
          </p>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <div className="center">
            <div className="section-badge">Les grandes étapes</div>
          </div>

          <div className="timeline">
            {PHASES.map((phase) => (
              <div className="timeline-item reveal" key={phase.num}>
                <div className="timeline-dot">{phase.num}</div>
                <div className="timeline-body">
                  <span className="timeline-period">{phase.period}</span>
                  <h4>{phase.title}</h4>
                  <p>{phase.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-block alt">
        <div className="container">
          <div className="center">
            <div className="section-badge">Calendrier détaillé</div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Activité</th>
                  <th>Date</th>
                  <th>Responsable</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {calendar.map((item, i) => (
                  <tr
                    key={i}
                    className={`${item.isPast ? 'is-past' : ''}${item.isNext ? ' is-next' : ''}`}
                  >
                    <td>{item.num ?? '—'}</td>
                    <td>{item.activity}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>{item.responsible}</td>
                    <td>
                      {item.isNext ? (
                        <span className="status-pill next">Prochaine étape</span>
                      ) : item.isPast ? (
                        <span className="status-pill done">Terminé</span>
                      ) : (
                        <span className="status-pill upcoming">À venir</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <div className="center">
            <div className="section-badge">Critères de présélection (vidéo — 100 pts)</div>
          </div>
          <p className="content-lead">
            Chaque projet est d'abord évalué à travers une vidéo de présentation
            (5 minutes maximum) selon la grille suivante.
          </p>

          <div className="criteria-grid">
            {PRESELECTION_CRITERIA.map((c) => (
              <div className="criteria-card reveal" key={c.title}>
                <div className="criteria-score">
                  <strong>{c.points}</strong>
                  <span>points</span>
                </div>
                <div>
                  <h4>{c.title}</h4>
                  <p>{c.desc}</p>
                  <ul>
                    {c.tags?.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-block alt">
        <div className="container">
          <div className="center">
            <div className="section-badge">Grille du pitch final (10 min — 60 pts)</div>
          </div>
          <p className="content-lead">
            10 minutes de présentation suivies de 5 minutes de questions/réponses,
            pour identifier les meilleurs projets à financer et accompagner.
          </p>

          <div className="criteria-grid">
            {PITCH_CRITERIA.map((c) => (
              <div className="criteria-card reveal" key={c.title}>
                <div className="criteria-score">
                  <strong>{c.points}</strong>
                  <span>points</span>
                </div>
                <div>
                  <h4>{c.title}</h4>
                  <p>{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Suivez le calendrier, ne manquez aucune étape</div>
          <p>Préparez votre candidature dès maintenant pour être prêt(e) le jour J.</p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/prix" className="btn-outline">Voir les prix</Link>
          </div>
        </div>
      </section>
    </>
  )
}

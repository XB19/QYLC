import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PRIZE_TABLE, PRIZE_TOTAL_PER_AXIS, PRIZE_GRAND_TOTAL } from '../content/prizes'
import { AWARDS } from '../content/awards'
import { AXES } from '../content/axes'

export default function Prizes() {
  useDocumentTitle('Prix & Récompenses')

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Prix
          </div>
          <h1>Prix & récompenses</h1>
          <p>
            Chacun des 4 pôles stratégiques récompense ses meilleurs projets,
            pour un total nationale de plusieurs millions de FCFA.
          </p>
        </div>
      </section>

      <section className="awards">
        <div className="container">
          <div className="section-badge">Par pôle stratégique</div>

          <div className="award-main">
            <span>Jusqu'à</span>
            <strong><span className="counter" data-target="1000000">0</span></strong>
            <em>FCFA</em>
            <span>pour le premier prix de chaque axe</span>
          </div>

          <div className="data-table-wrap" style={{ maxWidth: 720, margin: '0 auto' }}>
            <table className="prize-table">
              <tbody>
                {PRIZE_TABLE.map((p) => (
                  <tr key={p.rank}>
                    <td>{p.rank}</td>
                    <td><span className="counter" data-target={p.amount} data-suffix=" FCFA">0</span></td>
                  </tr>
                ))}
                <tr>
                  <td>Total / pôle</td>
                  <td><span className="counter" data-target={PRIZE_TOTAL_PER_AXIS} data-suffix=" FCFA">0</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="content-lead" style={{ marginTop: 40 }}>
            Soit une enveloppe globale de{' '}
            <strong style={{ color: 'var(--orange)' }}>
              <span className="counter" data-target={PRIZE_GRAND_TOTAL} data-suffix=" FCFA">0</span>
            </strong>{' '}
            répartie sur les {AXES.length} pôles stratégiques du QYLC 2026.
          </p>
        </div>
      </section>

      <section className="content-block alt">
        <div className="container">
          <div className="center">
            <div className="section-badge">Prix thématiques & accompagnement</div>
          </div>

          <div className="prize-cards">
            {AWARDS.map((award) => (
              <div className="prize-card reveal" key={award.title}>
                <i className={award.icon}></i>
                <h4>{award.title}</h4>
                <p>{award.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Votre projet peut faire partie des lauréats 2026</div>
          <p>
            Soumettez votre candidature et tentez de remporter l'un des prix
            de la 4e édition du Qavah Youth Leadership Challenge.
          </p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/processus" className="btn-outline">Voir les critères</Link>
          </div>
        </div>
      </section>
    </>
  )
}

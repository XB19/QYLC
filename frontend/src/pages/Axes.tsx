import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { AXES } from '../content/axes'

export default function Axes() {
  useDocumentTitle('Axes stratégiques')

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Axes stratégiques
          </div>
          <h1>Les 4 pôles stratégiques 2026</h1>
          <p>
            Chaque projet candidat doit s'inscrire dans l'un des quatre grands pôles
            stratégiques du QYLC 2026, pensés pour couvrir l'ensemble des défis
            communautaires prioritaires.
          </p>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          {AXES.map((axe, i) => (
            <div className="axis-detail reveal" key={axe.slug}>
              <div className="axis-detail-image">
                <span className="axis-detail-number">{i + 1}</span>
                <img src={axe.image} alt={axe.title} />
              </div>

              <div className="axis-detail-content">
                <h3>{axe.title}</h3>
                <p>{axe.intro}</p>

                <div className="axis-themes">
                  {axe.themes.map((theme) => (
                    <div className="axis-theme" key={theme.title}>
                      <i className="fa-solid fa-circle-check"></i>
                      <div>
                        <strong>{theme.title}</strong>
                        <span>{theme.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Votre projet s'inscrit dans l'un de ces pôles ?</div>
          <p>
            Soumettez votre candidature dès maintenant et rejoignez la 4e édition
            du Qavah Youth Leadership Challenge.
          </p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/processus" className="btn-outline">Voir le déroulement</Link>
          </div>
        </div>
      </section>
    </>
  )
}

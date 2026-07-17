import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { OBJECTIFS_SPECIFIQUES, DURABILITE } from '../content/about'

export default function About() {
  useDocumentTitle('À propos')

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / À propos
          </div>
          <h1>À propos du QYLC 2026</h1>
          <p>
            Depuis trois éditions, le Qavah Youth Leadership Challenge forme et mobilise
            des centaines de jeunes leaders togolais et africains autour de la vision de Qavah :
            « mettre ensemble, attendre avec espoir et construire pour demain ».
          </p>
        </div>
      </section>

      <section className="about-qylc">
        <div className="container">
          <div className="about-grid">
            <div className="about-image">
              <img src="/images/about.webp" alt="Contexte QYLC" />
            </div>
            <div className="about-content">
              <div className="section-tag">Contexte & justification</div>
              <p style={{ fontSize: '1.2rem', lineHeight: 1.6 }}>
                Les défis auxquels nos sociétés font face — chômage des jeunes, gestion des déchets,
                inclusion sociale, adaptation climatique, fracture numérique — nécessitent désormais
                non seulement des leaders inspirés, mais aussi des leaders capables de transformer
                les idées en solutions concrètes et collectives. C'est dans cette dynamique que
                s'inscrit la 4ᵉ édition prévue en 2026.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="content-block alt">
        <div className="container">
          <div className="center">
            <div className="section-badge">Objectif général</div>
          </div>
          <p className="content-lead">
            Renforcer le leadership et l'innovation des jeunes pour qu'ils deviennent des agents
            de transformation communautaire et citoyenne.
          </p>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <div className="center">
            <div className="section-badge">Objectifs spécifiques</div>
          </div>

          <div className="about-values">
            {OBJECTIFS_SPECIFIQUES.map((obj, i) => (
              <div className="value-card" key={i}>
                <span className="value-num">{i + 1}</span>
                <p>{obj}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-block alt">
        <div className="container">
          <div className="center">
            <div className="section-badge">Public cible</div>
          </div>

          <p className="content-lead">
            Jeunes ou groupes de jeunes du programme de Compassion International Togo, âgés de 12 à 22 ans,
            étudiants, diplômés, jeunes entrepreneurs ou acteurs associatifs.
          </p>

          <div className="audience-grid">
            <div className="audience-card reveal">
              <i className="fa-solid fa-users"></i>
              <h4><span className="counter" data-target="100">0</span> participants</h4>
              <p>Sélectionnés à l'échelle nationale pour cette 4ᵉ édition.</p>
            </div>

            <div className="audience-card reveal">
              <i className="fa-solid fa-venus"></i>
              <h4>≥ 50 %</h4>
              <p>De femmes parmi les participants sélectionnés.</p>
            </div>

            <div className="audience-card reveal">
              <i className="fa-solid fa-hand-holding-heart"></i>
              <h4>Inclusion</h4>
              <p>Des jeunes issus de milieux défavorisés ou de zones rurales.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <div className="center">
            <div className="section-badge">Durabilité du programme</div>
          </div>

          <div className="about-values">
            {DURABILITE.map((point, i) => (
              <div className="value-card" key={i}>
                <span className="value-num"><i className="fa-solid fa-seedling"></i></span>
                <p>{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Prêt(e) à devenir un agent de transformation ?</div>
          <p>
            Rejoignez la 4e édition du Qavah Youth Leadership Challenge
            et faites partie de la prochaine génération de leaders africains.
          </p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/axes-strategiques" className="btn-outline">Découvrir les axes</Link>
          </div>
        </div>
      </section>
    </>
  )
}

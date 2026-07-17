import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { AXES } from '../content/axes'
import { STATS } from '../content/stats'
import { STEPS } from '../content/steps'
import { AWARDS } from '../content/awards'
import { FAQ } from '../content/faq'

const GALLERY_IMAGES = [...AXES.map((a) => a.image), '/images/about.webp', '/images/theme-bg.webp']

export default function Index() {
  useDocumentTitle()

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <video className="hero-video" autoPlay muted loop playsInline poster="/images/leadership.webp">
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>
        <div className="hero-glow"></div>

        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="title-white">Qavah Youth</span>
              <span className="title-yellow">Leadership</span>
              <span className="title-yellow second-line">Challenge 2026</span>
            </h1>

            <div className="hero-slogan">
              Innover ensemble pour transformer nos communautés
            </div>

            <div className="hero-buttons">
              <Link to="/postuler" className="hero-btn hero-btn-orange">Postuler maintenant</Link>
              <a href="#decouvrir" className="hero-btn hero-btn-outline">Découvrir le programme</a>
            </div>
          </div>
        </div>
      </section>

      {/* POURQUOI QYLC */}
      <section className="about-qylc" id="decouvrir">
        <div className="container">
          <div className="about-grid">
            <div className="about-image">
              <img src="/images/about.webp" alt="QYLC" />
            </div>
            <div className="about-content">
              <div className="section-tag">Pourquoi QYLC ?</div>
              <p>
                Depuis plusieurs années, <strong>Qavah Youth Leadership Challenge</strong> accompagne
                les jeunes dans le développement de leurs compétences en leadership, innovation et
                engagement citoyen. L'édition 2026 vise à transformer les idées en solutions concrètes
                capables d'impacter durablement les communautés.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTIQUES */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div className="stat-box" key={stat.label}>
                <div className="stat-icon"><i className={stat.icon}></i></div>
                <h2><span className="counter" data-target={stat.target} data-prefix={stat.prefix}>0</span></h2>
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THEME */}
      <section className="theme-section">
        <div className="theme-overlay"></div>
        <div className="container">
          <div className="theme-content">
            <div className="theme-tag">Thème officiel 2026</div>
            <h2>
              "Innover ensemble<br />
              pour <span>transformer nos</span><br />
              <span>communautés</span>"
            </h2>
            <p>
              Face aux défis liés au chômage, à l'environnement, à l'inclusion sociale et à la
              transformation numérique, les jeunes sont appelés à imaginer et mettre en œuvre des
              solutions concrètes, durables et innovantes.
            </p>
          </div>
        </div>
      </section>

      {/* LES 4 POLES STRATEGIQUES */}
      <section className="axes">
        <div className="container">
          <div className="section-badge">Les 4 pôles stratégiques</div>

          <div className="axes-grid">
            {AXES.map((axe) => (
              <article className="axe-card" key={axe.slug}>
                <img src={axe.image} alt={axe.title} />
                <div className="overlay"></div>
                <div className="axe-content">
                  <h3>{axe.title}</h3>
                  <p>{axe.short}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="center" style={{ marginTop: 45 }}>
            <Link to="/axes-strategiques" className="btn-primary">Explorer les 4 pôles en détail</Link>
          </div>
        </div>
      </section>

      {/* GALERIE DEFILANTE */}
      <section className="gallery">
        <div className="gallery-heading">
          <div className="section-badge">Aperçu du programme</div>
          <p>Un avant-goût des thématiques et des univers explorés par les jeunes leaders du QYLC.</p>
        </div>

        <div className="gallery-viewport">
          <div className="gallery-track">
            {GALLERY_IMAGES.map((img, i) => (
              <figure key={i}>
                <img src={img} alt="Aperçu QYLC" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESSUS */}
      <section className="process">
        <div className="process-title">Comment se déroule le challenge ?</div>

        <div className="container">
          <div className="steps-grid">
            {STEPS.map((step) => (
              <div className="step-card" key={step.tag}>
                <div className="step-tag">{step.tag}</div>
                <h4>{step.title}</h4>
                <p>{step.period}</p>
              </div>
            ))}
          </div>

          <div className="center" style={{ marginTop: 50 }}>
            <Link to="/processus" className="btn-secondary">Voir le calendrier complet</Link>
          </div>
        </div>
      </section>

      {/* RECOMPENSES */}
      <section className="awards">
        <div className="container">
          <div className="section-badge">Ce que les gagnants remportent</div>

          <div className="award-main">
            <span>Jusqu'à</span>
            <strong><span className="counter" data-target="1000000">0</span></strong>
            <em>FCFA</em>
            <span>pour le premier prix</span>
          </div>

          <div className="awards-grid">
            {AWARDS.slice(0, 4).map((award) => (
              <div className="award-card" key={award.title}>
                <img src={award.image} alt={award.title} />
                <h4>{award.title}</h4>
              </div>
            ))}
          </div>

          <div className="center" style={{ marginTop: 45 }}>
            <Link to="/prix" className="btn-primary">Voir tous les prix</Link>
          </div>
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="testimonials">
        <div className="testimonials-overlay"></div>
        <div className="container">
          <h2 className="testimonials-title">Ils ont participé, ils témoignent</h2>

          <div className="testimonial-card active">
            <div className="testimonial-content">
              <p>
                Le QYC a transformé ma vision du leadership et m'a permis de lancer mon projet.
              </p>

              <div className="author-box">
                <div className="author-flag"></div>
                <div>
                  <h4>KOMADAN Josué</h4>
                  <span>Participant de TQG'005</span>
                </div>
              </div>

              <div className="testimonial-nav">
                <button><i className="fa-solid fa-chevron-left"></i></button>
                <button><i className="fa-solid fa-chevron-right"></i></button>
              </div>
            </div>

            <div className="testimonial-image">
              <img src="/images/leadership.webp" alt="" />
              <div className="slider-dots">
                <span className="active"></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq">
        <div className="container">
          <h2 className="faq-title">Questions fréquentes :</h2>

          <div className="faq-grid">
            {FAQ.map((column, i) => (
              <div className="faq-column" key={i}>
                {column.map((item) => (
                  <details key={item.q}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Votre idée peut changer une communauté entière</div>
          <p>
            Rejoignez la 4e édition du Qavah Youth Leadership Challenge et faites partie de la
            prochaine génération de leaders africains.
          </p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/axes-strategiques" className="btn-outline">Découvrir le programme</Link>
          </div>
        </div>
      </section>
    </>
  )
}

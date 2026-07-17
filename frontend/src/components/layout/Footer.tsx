import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { SOCIAL_LINKS } from '../../content/socialLinks'
import { showToast } from '../../lib/pageEffects'

const USEFUL_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/axes-strategiques', label: 'Axes stratégiques' },
  { to: '/processus', label: 'Processus' },
  { to: '/prix', label: 'Prix' },
  { to: '/laureats', label: 'Lauréats' },
  { to: '/postuler', label: 'Postuler' },
  { to: '/contact', label: 'Contact' },
]

export default function Footer() {
  const [email, setEmail] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (email) {
      showToast('Merci ! Vous êtes inscrit(e) à la newsletter QYLC.', 'success')
      setEmail('')
    }
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>Liens utiles</h4>
            <ul>
              {USEFUL_LINKS.map((link) => (
                <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Qavah Youth Leadership Challenge Togo</h4>
            <p>
              Face aux défis liés au chômage, à l'environnement, à l'inclusion sociale
              et à la transformation numérique, les jeunes sont appelés à imaginer
              et mettre en œuvre des solutions concrètes, durables et innovantes.
            </p>
            <div className="footer-socials">
              {SOCIAL_LINKS.map((link) => (
                <a key={link.name} href={link.url} target="_blank" rel="noopener" aria-label={link.name}>
                  <i className={link.icon} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4>Souscrire au newsletter</h4>
            <form onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit">SOUSCRIRE</button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} Qavah Youth Togo — Qavah Youth Leadership Challenge. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}

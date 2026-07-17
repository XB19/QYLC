import { NavLink } from 'react-router-dom'

const NAV_LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/a-propos', label: 'À propos' },
  { to: '/axes-strategiques', label: 'Axes stratégiques' },
  { to: '/processus', label: 'Processus' },
  { to: '/prix', label: 'Prix' },
  { to: '/laureats', label: 'Lauréats' },
  { to: '/postuler', label: 'Postuler' },
]

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="container nav-container">
        <NavLink to="/" className="logo">
          <img src="/images/logo.png" alt="QYLC Logo" />
        </NavLink>

        <ul className="nav-menu">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end}>{link.label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <NavLink to="/contact" className="contact-btn">Contactez-nous</NavLink>
        </div>

        <button className="mobile-menu-btn" aria-label="Ouvrir le menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <div className="mobile-menu">
        {NAV_LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end}>{link.label}</NavLink>
        ))}
        <NavLink to="/contact" className="mobile-contact">Contactez-nous</NavLink>
      </div>
    </nav>
  )
}

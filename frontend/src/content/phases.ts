export interface Phase {
  num: number
  title: string
  period: string
  desc: string
}

export const PHASES: Phase[] = [
  {
    num: 1, title: 'Lancement & appel à candidatures', period: 'Janvier 2026',
    desc: "Ouverture officielle de la 4ᵉ édition et lancement de l'appel à candidatures auprès des jeunes des CDEJ.",
  },
  {
    num: 2, title: 'Bootcamp intensif', period: 'Février 2026',
    desc: 'Formation intensive en leadership, innovation et patriotisme pour préparer les candidats retenus.',
  },
  {
    num: 3, title: 'Défis communautaires en équipes', period: 'Mars - Avril 2026',
    desc: 'Mise en application des compétences acquises à travers des défis communautaires réels, en équipe.',
  },
  {
    num: 4, title: 'Hackathon & Digital Lab', period: 'Mai 2026',
    desc: 'Accélération des projets à composante technologique dans un format hackathon.',
  },
  {
    num: 5, title: 'Service citoyen et engagement terrain', period: 'Printemps 2026',
    desc: "Actions concrètes de volontariat et d'engagement citoyen sur le terrain.",
  },
  {
    num: 6, title: 'Grande finale — Pitch & Invest Day', period: 'Juillet 2026',
    desc: 'Présentation finale des projets devant le jury et remise des prix aux lauréats.',
  },
]

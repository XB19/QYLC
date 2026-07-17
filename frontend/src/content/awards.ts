export interface Award {
  icon: string
  title: string
  desc: string
  image: string
}

export const AWARDS: Award[] = [
  { icon: 'fa-solid fa-rocket', title: 'Prix Qavah Impact', desc: "Financement d'amorçage pour l'équipe gagnante.", image: '/images/leadership.webp' },
  { icon: 'fa-solid fa-venus-mars', title: 'Prix Genre & Inclusion', desc: "Meilleure équipe engagée sur l'égalité.", image: '/images/entrepreneuriat.webp' },
  { icon: 'fa-solid fa-microchip', title: 'Prix Innovation Digitale', desc: 'Projet le plus technologique.', image: '/images/digital.webp' },
  { icon: 'fa-solid fa-leaf', title: 'Accélération & Incubation', desc: "6 mois d'accompagnement par des hubs partenaires.", image: '/images/environnement.webp' },
  { icon: 'fa-solid fa-globe', title: 'Réseautage International', desc: "Opportunités de mise en réseau à l'échelle internationale.", image: '/images/about.webp' },
]

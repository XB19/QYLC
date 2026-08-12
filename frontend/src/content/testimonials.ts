export interface Testimonial {
  name: string
  role: string
  quote: string
  photo: string
}

// Ajoutez ici les témoignages des anciens participants (photo carrée recommandée, 400x400px min).
export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'DOGO Dieu Beni',
    role: 'Participante du QYLC',
    quote: "Monter sur cette scène m'a appris que ma voix compte et peut inspirer d'autres jeunes.",
    photo: '/images/testimonial-dogo-dieu-beni.jpg',
  },
  {
    name: 'KOMADAN Josué',
    role: "Participant de TQG'005",
    quote: "Le QYC a transformé ma vision du leadership et m'a permis de lancer mon projet.",
    photo: '/images/testimonial-komadan-josue.jpg',
  },
  {
    name: 'GBADAMASSI Shalom',
    role: 'Participant du QYLC',
    quote: "Le QYLC m'a donné les outils et la confiance pour porter mon projet devant un vrai jury.",
    photo: '/images/testimonial-gbadamassi-shalom.jpg',
  },
]

export interface FaqItem {
  q: string
  a: string
}

export const FAQ: FaqItem[][] = [
  [
    { q: 'Qui peut participer ?', a: 'Tous les jeunes de 12 à 22 ans porteurs de projets, issus du programme de Compassion International Togo, étudiants, diplômés, jeunes entrepreneurs ou acteurs associatifs.' },
    { q: 'La participation est-elle gratuite ?', a: 'Oui, la participation au QYLC est totalement gratuite.' },
    { q: 'Quels documents fournir ?', a: "Une pièce d'identité et le dossier de présentation du projet (vidéo et document)." },
  ],
  [
    { q: 'Comment soumettre un projet ?', a: 'Via le formulaire en ligne ou le QR code, puis en créant un compte sur la plateforme dédiée.' },
    { q: 'Peut-on candidater en équipe ?', a: 'Oui, les candidatures individuelles comme collectives sont acceptées.' },
    { q: 'Comment les projets sont-ils évalués ?', a: 'Par un jury indépendant, selon une grille de critères objective (pertinence, pérennité, écologie, clarté, originalité, qualité vidéo).' },
  ],
]

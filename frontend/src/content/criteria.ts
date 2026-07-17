export interface Criterion {
  title: string
  points: number
  desc: string
  tags?: string[]
}

export const PRESELECTION_CRITERIA: Criterion[] = [
  {
    title: 'La Pertinence du Projet', points: 20,
    desc: 'Le projet répond-il clairement à un problème communautaire réel et à un besoin prioritaire, pour un maximum de bénéficiaires ?',
    tags: ["Alignement problème-solution", 'Besoin communautaire', "Échelle d'impact"],
  },
  {
    title: "La Pérennité de l'Initiative", points: 20,
    desc: 'Les porteurs ont-ils prévu de poursuivre le projet une fois le financement initial terminé ?',
    tags: ['Viabilité économique', 'Soutien local', 'Transfert de compétences'],
  },
  {
    title: 'Le Caractère Écologique', points: 20,
    desc: "Le projet respecte-t-il l'environnement dans sa mise en œuvre ?",
    tags: ['Impact environnemental', 'Pratiques durables', 'Sensibilisation'],
  },
  {
    title: 'La Clarté', points: 15,
    desc: 'Le projet est-il cohérent, bien structuré et facile à comprendre pour un jury non spécialiste ?',
    tags: ['Structure du document', 'Compréhensibilité', 'Faisabilité logique'],
  },
  {
    title: "L'Originalité", points: 15,
    desc: "L'idée est-elle unique et innovante dans le contexte local, ou apporte-t-elle une amélioration créative à l'existant ?",
    tags: ["Nouveauté de l'approche", "Amélioration de l'existant", 'Pensée hors des sentiers battus'],
  },
  {
    title: 'Qualité des Vidéos', points: 10,
    desc: 'La vidéo de présentation (5 minutes maximum) est-elle nette, audible et professionnelle ?',
    tags: ["Qualité de l'image", 'Qualité du son', 'Professionnalisme'],
  },
]

export const PITCH_CRITERIA: Criterion[] = [
  {
    title: 'Clarté et qualité de la communication', points: 20,
    desc: 'Présentation orale fluide et convaincante, outils visuels pertinents, capacité à captiver le jury.',
  },
  {
    title: 'Impact attendu et valeur sociale/économique', points: 20,
    desc: 'Impact clair sur les bénéficiaires, contribution au développement local, durabilité et scalabilité.',
  },
  {
    title: 'Réponses aux questions du jury', points: 20,
    desc: 'Pertinence, clarté et maîtrise du sujet lors des échanges avec le jury.',
  },
]

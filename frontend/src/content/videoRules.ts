export interface VideoRule {
  icon: string
  title: string
  desc: string
}

export const VIDEO_RULES: VideoRule[] = [
  { icon: 'fa-solid fa-clock', title: 'Format', desc: 'Vidéo de présentation de projet, 5 minutes maximum.' },
  { icon: 'fa-solid fa-user-group', title: 'Public ciblé', desc: "Jeunes du programme Compassion International porteurs de projets dans l'un des 4 pôles stratégiques." },
  { icon: 'fa-solid fa-flag-checkered', title: 'Objectif', desc: 'Sélectionner les meilleures initiatives pour accéder au pitch final de 10 minutes.' },
]

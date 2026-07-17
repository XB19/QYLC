export interface AxisTheme {
  title: string
  desc: string
}

export interface Axis {
  slug: string
  title: string
  image: string
  intro: string
  short: string
  themes: AxisTheme[]
}

export const AXES: Axis[] = [
  {
    slug: 'leadership',
    title: 'Leadership & Impact Social',
    image: '/images/leadership.webp',
    intro:
      "Ce pôle vise à encourager les jeunes à développer des initiatives qui " +
      'renforcent le tissu social et contribuent au bien-être collectif.',
    short: 'Éducation, Santé, Inclusion, Citoyenneté, Patriotisme, Cohésion sociale',
    themes: [
      { title: 'Éducation', desc: "Accès à l'éducation, qualité de l'enseignement, orientation scolaire, alphabétisation des adultes." },
      { title: 'Santé', desc: 'Sensibilisation, santé communautaire, lutte contre les maladies endémiques, santé mentale des jeunes.' },
      { title: 'Inclusion', desc: 'Intégration des personnes vulnérables : handicapés, orphelins, jeunes filles, populations marginalisées.' },
      { title: 'Cohésion sociale', desc: 'Vivre-ensemble, tolérance, paix et résolution pacifique des conflits.' },
      { title: 'Citoyenneté', desc: 'Participation des jeunes à la vie publique, connaissance des droits et devoirs civiques.' },
      { title: 'Patriotisme', desc: 'Volontariat, service communautaire, promotion des valeurs citoyennes et de l’amour de la patrie.' },
    ],
  },
  {
    slug: 'entrepreneuriat',
    title: 'Innovation Économique & Entrepreneuriat',
    image: '/images/entrepreneuriat.webp',
    intro:
      'Ce pôle met en avant des projets qui créent de la valeur économique, ' +
      "favorisent l'autonomie financière des jeunes et stimulent la croissance locale.",
    short: 'Agriculture, Emploi des jeunes, Commerce, Services, Revenus durables',
    themes: [
      { title: 'Agriculture', desc: 'Innovations agricoles, agrobusiness, transformation locale, sécurité alimentaire.' },
      { title: 'Emploi des jeunes', desc: "Formation professionnelle, insertion, création d'emplois durables." },
      { title: 'Commerce', desc: 'Valorisation des produits locaux, e-commerce, circuits courts, marchés communautaires.' },
      { title: 'Services', desc: 'Transport, restauration, loisirs, services financiers inclusifs.' },
      { title: 'Revenus durables', desc: 'Projets générant des revenus durables, coopératives, micro-entreprises.' },
    ],
  },
  {
    slug: 'digital',
    title: 'Technologie & Transformation Digitale',
    image: '/images/digital.webp',
    intro:
      'Ce pôle vise à stimuler l’usage du numérique et des nouvelles technologies ' +
      'comme leviers de changement.',
    short: 'Applications mobiles, Intelligence artificielle, E-gouvernance, Solutions numériques',
    themes: [
      { title: 'Solutions numériques', desc: "Applications mobiles et plateformes digitales pour l'éducation, la santé, l'agriculture ou le commerce." },
      { title: 'Intelligence artificielle', desc: "Exploitation de l'IA pour résoudre des problèmes locaux : analyse agricole, traduction, e-learning." },
      { title: 'E-gouvernance', desc: 'Outils numériques pour la transparence, la participation citoyenne et l’efficacité des services publics.' },
      { title: 'Outils digitaux communautaires', desc: 'Plateformes collaboratives, gestion communautaire, digitalisation des processus associatifs.' },
    ],
  },
  {
    slug: 'environnement',
    title: 'Environnement, Culture & Durabilité',
    image: '/images/environnement.webp',
    intro:
      'Ce pôle intègre la protection de l’environnement, la valorisation culturelle ' +
      'et la promotion d’un développement durable.',
    short: 'Climat, Gestion des déchets, Énergies renouvelables, Arts et culture',
    themes: [
      { title: 'Climat', desc: 'Sensibilisation au changement climatique, reboisement, éducation environnementale.' },
      { title: 'Gestion des déchets', desc: 'Recyclage, économie circulaire, réduction des plastiques, valorisation des déchets organiques.' },
      { title: 'Énergies renouvelables', desc: "Solutions solaires, biomasse, éolienne pour l'accès durable à l'énergie." },
      { title: 'Arts & culture', desc: 'Créativité, talents artistiques, patrimoine national et africain.' },
      { title: 'Patrimoine & identité africaine', desc: 'Traditions, langues locales, artisanat et mémoire historique.' },
    ],
  },
]

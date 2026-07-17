export interface Step {
  tag: string
  title: string
  period: string
}

export const STEPS: Step[] = [
  { tag: 'Étape 1', title: 'Appel à candidatures', period: 'Janvier 2026' },
  { tag: 'Étape 2', title: 'Présélection', period: 'par le Jury' },
  { tag: 'Étape 3', title: 'Pitch &', period: 'Invest Day' },
  { tag: 'Étape 4', title: 'Remise du', period: 'Prix Final' },
]

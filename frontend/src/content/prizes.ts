import { AXES } from './axes'

export interface PrizeRow {
  rank: string
  amount: number
}

export const PRIZE_TABLE: PrizeRow[] = [
  { rank: '1er Prix', amount: 1_000_000 },
  { rank: '2ème Prix', amount: 500_000 },
  { rank: '3ème Prix', amount: 250_000 },
  { rank: '4ème Prix', amount: 100_000 },
  { rank: '5ème Prix', amount: 100_000 },
]

export const PRIZE_TOTAL_PER_AXIS = PRIZE_TABLE.reduce((sum, p) => sum + p.amount, 0)
export const PRIZE_GRAND_TOTAL = PRIZE_TOTAL_PER_AXIS * AXES.length

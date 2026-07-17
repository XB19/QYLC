export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

const PAGE_SIZE = 15

export function paginationOffset(page: number) {
  return { skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }
}

export function buildPaginatedResponse<T>(items: T[], count: number, page: number): Paginated<T> {
  const numPages = Math.ceil(count / PAGE_SIZE)
  return {
    count,
    next: page < numPages ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results: items,
  }
}

export { PAGE_SIZE }

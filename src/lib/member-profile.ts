import { memberUrl } from './presentation'

export type PagedRelationship = 'children' | 'partners'
export type RelationshipPage = { page: number; lastPage: number; total: number }
export type RelatedPagination = Partial<Record<PagedRelationship, RelationshipPage>>

export function memberProfileUrl(
  personId: string,
  pagination: RelatedPagination = {},
  change?: { list: PagedRelationship; page: number },
): string {
  const query = new URLSearchParams()
  for (const list of ['children', 'partners'] as const) {
    const page = change?.list === list ? change.page : pagination[list]?.page
    if (page && Number.isSafeInteger(page) && page > 1) query.set(`${list}_page`, String(page))
  }
  const search = query.toString()
  return memberUrl(personId) + (search ? `?${search}` : '')
}

export function parentEditPayload<T extends { parent_id: string }>(draft: T, replacement: string | null): T {
  // The existing parent always remains part of the opened draft. Selecting or
  // clearing a replacement must not mutate that original ID after a failed save.
  return { ...draft, parent_id: replacement ?? draft.parent_id }
}

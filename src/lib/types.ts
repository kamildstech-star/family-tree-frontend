export type LifeStatus = 'living' | 'deceased' | 'unknown'
export type Gender = 'male' | 'female' | 'other' | 'unknown' | 'unspecified' | null
export interface LifeDate { year: number | null; month: number | null; day: number | null; precision: 'unknown' | 'year' | 'month' | 'day'; qualifier: 'exact' | 'about' }
export interface Person {
  id: string; fullName: string; alternateName?: string | null; gender?: Gender; lifeStatus: LifeStatus
  birth?: LifeDate; death?: LifeDate; photoUrl?: string | null; archived?: boolean
  lockVersion?: number; birthplace?: string | null; biography?: string | null; disambiguation?: string | null; parentNames?: string[]; archivedPlaceholder?: boolean; profileMediaId?: string | null
}
export interface ParentLink { id?: string; parentId: string; childId: string; parentRole: 'father' | 'mother'; lineageKind?: string }
export interface Partnership { id?: string; personAId: string; personBId: string; status?: string }
export interface Elder { id?: string; person: Person; title?: string | null; sortOrder?: number; isEnabled?: boolean; defaultDepth?: number }
export interface AuthUser { id: string|number; name: string; email: string; role: 'admin' | 'editor' | 'viewer' }
export interface Shared {
  auth?: { user?: AuthUser | null }
  flash?: { success?: string | null; error?: string | null }
  capabilities?: { canEdit?: boolean; canAdmin?: boolean }
  familyName?: string
  family?: { displayName?: string; description?: string; displayTimezone?: string }
  [key: string]: unknown
}
export interface Branch {
  rootPersonId: string; scope: 'ancestors' | 'descendants'; depth: number; graphRevision: number
  persons: Person[]; parentRelationships: ParentLink[]; partnerships: Partnership[]
  contextPersonIds: string[]; archivedPlaceholderIds: string[]; expansion?: {personId:string;hasMore:boolean}[]
  counts: { uniqueReturnedPeople: number; returnedBranchPeople: number; returnedContextPeople: number; returnedArchivedPlaceholders: number }
  limits: { truncated: boolean; reason?: string | null; configuredPersonCap: number; configuredRenderInstanceCap: number }
}
export interface Paginator<T> { data: T[]; current_page?: number; last_page?: number; total?: number; prev_page_url?: string | null; next_page_url?: string | null }

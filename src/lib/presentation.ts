import type { LifeDate, Person } from './types'
const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
export function emptyDate(): LifeDate { return { year: null, month: null, day: null, precision: 'unknown', qualifier: 'exact' } }
export function formatDate(date?: LifeDate | null): string {
  if (!date || date.precision === 'unknown' || !date.year) return ''
  const month = date.month == null ? '' : months[date.month - 1]
  const result = date.precision === 'day' && month && date.day ? `${date.day} ${month} ${date.year}` : date.precision === 'month' && month ? `${month} ${date.year}` : String(date.year)
  return date.qualifier === 'about' ? `About ${result}` : result
}
export function lifeDates(person: Person): string {
  if (person.archived) return ''
  const b = formatDate(person.birth), d = formatDate(person.death)
  if (b && d) return `${b} – ${d}`
  if (b) return `Born ${b}`
  if (d) return `Died ${d}`
  return person.lifeStatus === 'deceased' ? 'Deceased · dates unknown' : 'Dates not recorded'
}
export function initials(name: string): string { return name.trim().split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase() || '?' }
export function memberUrl(id: string): string { return `/members/${encodeURIComponent(id)}` }
export function treeUrl(id: string): string { return `/tree/${encodeURIComponent(id)}` }

export function resolveBranchSelection(rootId: string, requestedId: string, people: ReadonlyMap<string, Person>): Person | undefined {
  return people.get(requestedId) ?? people.get(rootId)
}

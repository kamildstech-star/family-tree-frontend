import type { Data, Datum } from 'family-chart'
import type { Branch, Person } from './types'
import { initials, lifeDates } from './presentation'

export function buildChartData(branch: Branch): Data {
  // Family Chart 0.9 only types gender as M/F and uses that in card styling/layout.
  // The adapter projects neutral records to a renderer-only fallback. Card styling
  // and presented facts never expose or infer a gender from that fallback.
  const people = new Map<string, Datum>()
  for (const p of branch.persons) {
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(p.id) || people.has(p.id)) continue
    people.set(p.id, {
      id:p.id,
      data:{ gender:p.gender === 'female' ? 'F' : 'M', member:p },
      rels:{ parents:[], spouses:[], children:[] },
    })
  }
  // Keep parent roles ordered for deterministic display; they remain explicit in the source DTO.
  for (const relationship of [...branch.parentRelationships].sort((a,b) => a.parentRole.localeCompare(b.parentRole))) {
    const parent = people.get(relationship.parentId), child = people.get(relationship.childId)
    if (!parent || !child || parent.id === child.id || child.rels.parents.includes(parent.id)) continue
    parent.rels.children.push(child.id); child.rels.parents.push(parent.id)
  }
  for (const partnership of branch.partnerships) {
    const a = people.get(partnership.personAId), b = people.get(partnership.personBId)
    if (!a || !b || a.id === b.id || a.rels.spouses.includes(b.id)) continue
    a.rels.spouses.push(b.id); b.rels.spouses.push(a.id)
  }
  return [...people.values()]
}

export function chartBudget(data: Data, root: string, cap: number): boolean {
  // D3 constructs its ancestry and progeny hierarchy before trimming to a requested depth.
  // Bound the complete expansion on both sides, including repeated paths and spouse cards.
  const members = new Map(data.map(p => [p.id,p]))
  if (!members.has(root) || !Number.isFinite(cap) || cap < 1) return false
  let total = -1 // the root produced by each directional traversal is rendered just once
  for (const direction of ['parents','children'] as const) {
    const visit = [{id:root, path:[] as string[]}]
    while (visit.length) {
      const edge = visit.pop()
      if (!edge || edge.path.includes(edge.id)) return false
      const p = members.get(edge.id)
      if (!p) continue
      total += 1 + (direction === 'children' ? p.rels.spouses.length : 0)
      if (total + visit.length > cap) return false
      const path = [...edge.path, edge.id]
      for (const id of p.rels[direction]) {
        visit.push({id,path})
        if (total + visit.length > cap) return false
      }
    }
  }
  return total <= cap
}
const escapeHtml = (input: string) => input.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c))
export function safePhotoPath(path?: string | null): string | null {
  // All approved photos are served by Laravel on the authenticated same origin.
  return path && /^\/(?!\/)[^\\\s<>"']+$/u.test(path) ? path : null
}
export function chartCard(person: Person, root: boolean, contextual: boolean) {
  const name = person.archivedPlaceholder || person.archived ? 'Archived Member' : person.fullName
  const url = person.archived || person.archivedPlaceholder ? null : safePhotoPath(person.photoUrl)
  const avatar = url ? `<img src="${escapeHtml(url)}" alt="">` : `<span>${escapeHtml(initials(name))}</span>`
  const description = person.archivedPlaceholder || person.archived ? 'Historical connection' : lifeDates(person)
  const roles = root ? ' chart-root' : contextual ? ' chart-context' : ''
  return `<button type="button" class="family-chart-person${roles}" aria-label="View details for ${escapeHtml(name)}"><span class="fcp-avatar" aria-hidden="true">${avatar}</span><span class="fcp-copy"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(description)}</small></span></button>`
}

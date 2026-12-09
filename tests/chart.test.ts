import { describe, expect, it } from 'vitest'
import type { Branch, Person } from '../src/lib/types'
import { buildChartData, chartBudget, chartCard, safePhotoPath } from '../src/lib/chart'
import { formatDate } from '../src/lib/presentation'
const people = ['elder','parent','child','partner','unknown'].map(id=>({id,fullName:id,lifeStatus:'unknown'} as Person))
const dto: Branch = {
  rootPersonId:'elder', scope:'descendants',depth:3,graphRevision:1,persons:people,
  parentRelationships:[{parentId:'elder',childId:'parent',parentRole:'father'},{parentId:'parent',childId:'child',parentRole:'mother'},{parentId:'partner',childId:'child',parentRole:'father'}],
  partnerships:[], contextPersonIds:['partner'],archivedPlaceholderIds:[],
  counts:{uniqueReturnedPeople:5,returnedBranchPeople:4,returnedContextPeople:1,returnedArchivedPlaceholders:0},
  limits:{truncated:false,configuredPersonCap:150,configuredRenderInstanceCap:250},
}
describe('Family Chart adapter', () => {
  it('preserves canonical parentage without inventing spouses or unknown people', () => {
    const data=buildChartData(dto)
    expect(data.find(x=>x.id==='child')?.rels.parents).toEqual(['partner','parent'])
    expect(data.find(x=>x.id==='partner')?.rels.spouses).toEqual([])
    expect(chartBudget(data,'elder',3)).toBe(true)
  })
  it('bounds repeated paths and refuses cycles in malformed projection input', () => {
    const data=buildChartData(dto)
    expect(chartBudget(data,'elder',2)).toBe(false)
    data.find(x=>x.id==='child')?.rels.children.push('elder')
    expect(chartBudget(data,'elder',250)).toBe(false)
  })
  it('treats member name and local URL as attribute data, not raw HTML', () => {
    expect(chartCard({ id:'a',fullName:'<img src=x onerror="evil()">',lifeStatus:'unknown',photoUrl:'/media/a?size=1&shape=card' },true,false)).toContain('&lt;img')
    expect(safePhotoPath('//external.example/track.jpg')).toBeNull()
    expect(safePhotoPath('/\\example/track.jpg')).toBeNull()
  })
})
it('displays year-only dates without inventing a day',()=>expect(formatDate({year:1940,month:null,day:null,precision:'year',qualifier:'about'})).toBe('About 1940'))

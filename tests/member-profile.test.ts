import { describe, expect, it } from 'vitest'
import { memberProfileUrl, parentEditPayload } from '../src/lib/member-profile'

describe('profile relationship pages', () => {
  const state = {
    children: { page: 2, lastPage: 3, total: 86 },
    partners: { page: 3, lastPage: 3, total: 88 },
  }

  it('moves one list without resetting the independently paginated list', () => {
    expect(memberProfileUrl('member-id', state, { list: 'children', page: 3 })).toBe('/members/member-id?children_page=3&partners_page=3')
    expect(memberProfileUrl('member-id', state, { list: 'partners', page: 2 })).toBe('/members/member-id?children_page=2&partners_page=2')
  })

  it('omits default and invalid pages but keeps the peer page', () => {
    expect(memberProfileUrl('member/id', state, { list: 'children', page: 1 })).toBe('/members/member%2Fid?partners_page=3')
    expect(memberProfileUrl('member-id', state, { list: 'partners', page: Number.NaN })).toBe('/members/member-id?children_page=2')
    expect(memberProfileUrl('member-id')).toBe('/members/member-id')
  })
})

it('clearing a rejected replacement submits the original parent and opened version', () => {
  const draft = { parent_id: 'original-parent', lock_version: 2, source_note: 'Edited note' }
  expect(parentEditPayload(draft, 'rejected-parent')).toEqual({ ...draft, parent_id: 'rejected-parent' })
  expect(draft.parent_id).toBe('original-parent')
  expect(parentEditPayload(draft, null)).toEqual({ parent_id: 'original-parent', lock_version: 2, source_note: 'Edited note' })
})

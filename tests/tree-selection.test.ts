import { describe, expect, it } from 'vitest'
import type { Person } from '../src/lib/types'
import { resolveBranchSelection } from '../src/lib/presentation'

const root: Person = { id:'root', fullName:'Branch Root', lifeStatus:'unknown' }
const elder: Person = { id:'elder', fullName:'Earlier Generation', lifeStatus:'unknown' }
const child: Person = { id:'child', fullName:'Later Generation', lifeStatus:'unknown' }

describe('active branch selection', () => {
  it('retains a selected person when they are still in the branch', () => {
    expect(resolveBranchSelection(root.id, child.id, new Map([[root.id,root],[child.id,child]]))).toEqual(child)
  })
  it('uses the branch root when filters remove the old selection', () => {
    const ancestors = new Map([[root.id,root],[elder.id,elder]])
    expect(resolveBranchSelection(root.id, child.id, ancestors)).toEqual(root)
  })
  it('does not invent a profile when the returned branch has no root', () => {
    expect(resolveBranchSelection(root.id, child.id, new Map())).toBeUndefined()
  })
})

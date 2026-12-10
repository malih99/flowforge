import { describe, expect, expectTypeOf, it } from 'vitest'
import type { ConditionBranch } from '../../types/condition-branch'
import type { WorkflowEdge } from '../workflow-edge'

describe('WorkflowEdge', () => {
  it('defines the required edge properties', () => {
    expectTypeOf<WorkflowEdge>().toEqualTypeOf<{
      id: string
      source: string
      target: string
      branch?: ConditionBranch
    }>()
  })

  it('allows edges without a condition branch', () => {
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'start-1',
      target: 'action-1',
    }

    expect(edge.branch).toBeUndefined()
  })

  it('supports true and false condition branches', () => {
    const trueEdge: WorkflowEdge = {
      id: 'edge-true',
      source: 'condition-1',
      target: 'action-1',
      branch: 'true',
    }

    const falseEdge: WorkflowEdge = {
      id: 'edge-false',
      source: 'condition-1',
      target: 'action-2',
      branch: 'false',
    }

    expect(trueEdge.branch).toBe('true')
    expect(falseEdge.branch).toBe('false')
  })
})

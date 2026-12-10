import { describe, expect, expectTypeOf, it } from 'vitest'
import type { ActionConfig } from '../action-config'
import type { ConditionConfig } from '../condition-config'
import type { WorkflowNode } from '../workflow-node'

describe('WorkflowNode', () => {
  it('supports all four node types', () => {
    expectTypeOf<WorkflowNode['type']>().toEqualTypeOf<'start' | 'action' | 'condition' | 'end'>()
  })

  it('preserves the correct config type for each node', () => {
    expectTypeOf<
      Extract<WorkflowNode, { type: 'action' }>['config']
    >().toEqualTypeOf<ActionConfig>()

    expectTypeOf<
      Extract<WorkflowNode, { type: 'condition' }>['config']
    >().toEqualTypeOf<ConditionConfig>()

    expectTypeOf<Extract<WorkflowNode, { type: 'start' }>['config']>().toEqualTypeOf<{
      initialValues: Record<string, string | number | boolean>
    }>()

    expectTypeOf<Extract<WorkflowNode, { type: 'end' }>>().toEqualTypeOf<{
      id: string
      type: 'end'
      label: string
    }>()
  })

  it('narrows node types using the discriminant property', () => {
    const node: WorkflowNode = {
      id: 'action-1',
      type: 'action',
      label: 'Set Variable',
      config: {
        operation: 'set-variable',
        variableName: 'count',
        value: 10,
      },
    }

    if (node.type === 'action') {
      expect(node.config.operation).toBe('set-variable')
      expect(node.config.variableName).toBe('count')
    } else {
      throw new Error('Expected an action node')
    }
  })
})

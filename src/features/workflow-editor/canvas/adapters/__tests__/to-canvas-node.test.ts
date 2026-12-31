import { describe, expect, it } from 'vitest'

import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import { toCanvasNode } from '../to-canvas-node'

describe('toCanvasNode', () => {
  it.each<WorkflowNode>([
    {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 100, y: 200 },
      config: {
        initialValues: {
          username: 'Malih',
          age: 26,
          isActive: true,
        },
      },
    },
    {
      id: 'action-1',
      type: 'action',
      label: 'Increment',
      position: { x: 200, y: 300 },
      config: {
        operation: 'increment-number',
        variableName: 'counter',
        amount: 2,
      },
    },
    {
      id: 'condition-1',
      type: 'condition',
      label: 'Check counter',
      position: { x: 300, y: 400 },
      config: {
        operator: 'greater-than',
        leftOperand: {
          kind: 'variable',
          variableName: 'counter',
        },
        rightOperand: {
          kind: 'literal',
          value: 10,
        },
      },
    },
    {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 400, y: 500 },
    },
  ])('preserves the complete domain node: $type', (node) => {
    const result = toCanvasNode(node)

    expect(result.id).toBe(node.id)
    expect(result.type).toBe(node.type)
    expect(result.position).toEqual(node.position)
    expect(result.data.node).toBe(node)
  })

  it('does not mutate the original domain node', () => {
    const node: WorkflowNode = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 100, y: 200 },
    }

    toCanvasNode(node)

    expect(node).toEqual({
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 100, y: 200 },
    })
  })

  it('includes validation errors in canvas node data', () => {
    const node: WorkflowNode = {
      id: 'action-1',
      type: 'action',
      label: 'Set Variable',
      position: { x: 100, y: 200 },
      config: {
        operation: 'set-variable',
        variableName: 'count',
        value: 1,
      },
    }

    const validationErrors = [
      {
        code: 'INVALID_NODE_CONFIG' as const,
        message: 'Action node configuration is invalid.',
        nodeId: 'action-1',
      },
    ]

    const result = toCanvasNode(node, validationErrors)

    expect(result.data.validationErrors).toEqual(validationErrors)
  })
})

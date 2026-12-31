import { describe, expect, it } from 'vitest'

import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import type { WorkflowCanvasNode } from '../../types'
import { toDomainNode } from '../to-domain-node'

const movedPosition = { x: 300, y: 400 }

describe('toDomainNode', () => {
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
  ])('preserves domain data and updates position: $type', (node) => {
    const canvasNode: WorkflowCanvasNode = {
      id: node.id,
      type: node.type,
      position: movedPosition,
      data: {
        node,
        validationErrors: [],
      },
    }

    const result = toDomainNode(canvasNode)

    expect(result).toEqual({
      ...node,
      position: movedPosition,
    })
  })

  it('does not mutate the original domain node', () => {
    const originalNode: WorkflowNode = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 100, y: 200 },
    }

    const canvasNode: WorkflowCanvasNode = {
      id: originalNode.id,
      type: originalNode.type,
      position: movedPosition,
      data: {
        node: originalNode,
        validationErrors: [],
      },
    }

    const result = toDomainNode(canvasNode)

    expect(result).not.toBe(originalNode)
    expect(originalNode.position).toEqual({ x: 100, y: 200 })
    expect(result.position).toEqual(movedPosition)
  })
})

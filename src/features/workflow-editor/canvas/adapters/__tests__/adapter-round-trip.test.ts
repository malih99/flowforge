import { describe, expect, it } from 'vitest'

import type { WorkflowEdge } from '../../../../../domain/workflow/models/workflow-edge'
import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import { toCanvasEdge } from '../to-canvas-edge'
import { toCanvasNode } from '../to-canvas-node'
import { toDomainEdge } from '../to-domain-edge'
import { toDomainNode } from '../to-domain-node'

describe('workflow adapter round trips', () => {
  it.each<WorkflowNode>([
    {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 100, y: 200 },
      config: {
        initialValues: { count: 0, enabled: true },
      },
    },
    {
      id: 'action-1',
      type: 'action',
      label: 'Increment',
      position: { x: 200, y: 300 },
      config: {
        operation: 'increment-number',
        variableName: 'count',
        amount: 1,
      },
    },
    {
      id: 'condition-1',
      type: 'condition',
      label: 'Check count',
      position: { x: 300, y: 400 },
      config: {
        operator: 'greater-than',
        leftOperand: {
          kind: 'variable',
          variableName: 'count',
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
  ])('preserves a domain node through a round trip: $type', (node) => {
    const result = toDomainNode(toCanvasNode(node))

    expect(result).toEqual(node)
  })

  it.each<WorkflowEdge>([
    {
      id: 'edge-plain',
      source: 'start-1',
      target: 'action-1',
    },
    {
      id: 'edge-true',
      source: 'condition-1',
      target: 'action-1',
      branch: 'true',
    },
    {
      id: 'edge-false',
      source: 'condition-1',
      target: 'end-1',
      branch: 'false',
    },
  ])('preserves a domain edge through a round trip: $id', (edge) => {
    const result = toDomainEdge(toCanvasEdge(edge))

    expect(result).toEqual(edge)
  })
})

import { describe, expect, it } from 'vitest'

import { createWorkflowNode } from '../create-workflow-node'

describe('createWorkflowNode', () => {
  const id = 'node-1'
  const position = { x: 100, y: 200 }

  it('creates a start node with empty initial values', () => {
    const node = createWorkflowNode('start', id, position)

    expect(node).toEqual({
      id,
      type: 'start',
      label: 'Start',
      position,
      config: {
        initialValues: {},
      },
    })
  })

  it('creates an action node with a default set-variable config', () => {
    const node = createWorkflowNode('action', id, position)

    expect(node).toEqual({
      id,
      type: 'action',
      label: 'New Action',
      position,
      config: {
        operation: 'set-variable',
        variableName: 'newVariable',
        value: '',
      },
    })
  })

  it('creates a condition node with default literal operands', () => {
    const node = createWorkflowNode('condition', id, position)

    expect(node).toEqual({
      id,
      type: 'condition',
      label: 'New Condition',
      position,
      config: {
        operator: 'equal',
        leftOperand: {
          kind: 'literal',
          value: '',
        },
        rightOperand: {
          kind: 'literal',
          value: '',
        },
      },
    })
  })

  it('creates an end node without a config', () => {
    const node = createWorkflowNode('end', id, position)

    expect(node).toEqual({
      id,
      type: 'end',
      label: 'End',
      position,
    })
  })

  it('preserves the provided id and position', () => {
    const customPosition = { x: 350, y: 420 }

    const node = createWorkflowNode('action', 'custom-node-id', customPosition)

    expect(node.id).toBe('custom-node-id')
    expect(node.position).toBe(customPosition)
  })
})

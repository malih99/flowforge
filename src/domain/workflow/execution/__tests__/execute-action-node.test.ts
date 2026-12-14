import { describe, expect, it } from 'vitest'
import type { ActionNode } from '../../models/workflow-node'
import { executeActionNode } from '../execute-action-node'

function createActionNode(config: ActionNode['config']): ActionNode {
  return {
    id: 'action-1',
    type: 'action',
    label: 'Test Action',
    position: { x: 0, y: 0 },
    config,
  }
}

describe('executeActionNode', () => {
  it('should set a variable', () => {
    const node = createActionNode({
      operation: 'set-variable',
      variableName: 'username',
      value: 'malih',
    })
    const variables = {}

    const error = executeActionNode(node, variables)

    expect(error).toBeNull()
    expect(variables).toEqual({ username: 'malih' })
  })

  it('should increment an existing numeric variable', () => {
    const node = createActionNode({
      operation: 'increment-number',
      variableName: 'count',
      amount: 5,
    })
    const variables = { count: 10 }

    const error = executeActionNode(node, variables)

    expect(error).toBeNull()
    expect(variables).toEqual({ count: 15 })
  })

  it('should append text to an existing string variable', () => {
    const node = createActionNode({
      operation: 'append-text',
      variableName: 'username',
      text: ' Leonine',
    })
    const variables = { username: 'Malih' }

    const error = executeActionNode(node, variables)

    expect(error).toBeNull()
    expect(variables).toEqual({ username: 'Malih Leonine' })
  })

  it('should return an error when incrementing an undefined variable', () => {
    const node = createActionNode({
      operation: 'increment-number',
      variableName: 'count',
      amount: 5,
    })
    const variables = {}

    const error = executeActionNode(node, variables)

    expect(error).toMatchObject({
      code: 'UNDEFINED_VARIABLE',
      nodeId: 'action-1',
    })
    expect(variables).toEqual({})
  })

  it('should return an error when incrementing a non-numeric variable', () => {
    const node = createActionNode({
      operation: 'increment-number',
      variableName: 'count',
      amount: 5,
    })
    const variables = { count: '10' }

    const error = executeActionNode(node, variables)

    expect(error).toMatchObject({
      code: 'INVALID_VARIABLE_TYPE',
      nodeId: 'action-1',
    })
    expect(variables).toEqual({ count: '10' })
  })

  it('should return an error when appending text to an undefined variable', () => {
    const node = createActionNode({
      operation: 'append-text',
      variableName: 'username',
      text: ' Leonine',
    })
    const variables = {}

    const error = executeActionNode(node, variables)

    expect(error).toMatchObject({
      code: 'UNDEFINED_VARIABLE',
      nodeId: 'action-1',
    })
    expect(variables).toEqual({})
  })

  it('should return an error when appending text to a non-string variable', () => {
    const node = createActionNode({
      operation: 'append-text',
      variableName: 'count',
      text: '5',
    })
    const variables = { count: 10 }

    const error = executeActionNode(node, variables)

    expect(error).toMatchObject({
      code: 'INVALID_VARIABLE_TYPE',
      nodeId: 'action-1',
    })
    expect(variables).toEqual({ count: 10 })
  })

  it('should reject a non-finite increment result', () => {
    const node = createActionNode({
      operation: 'increment-number',
      variableName: 'count',
      amount: Number.MAX_VALUE,
    })
    const variables = { count: Number.MAX_VALUE }

    const error = executeActionNode(node, variables)

    expect(error).toMatchObject({
      code: 'INVALID_OPERATION_RESULT',
      nodeId: 'action-1',
    })
    expect(variables).toEqual({ count: Number.MAX_VALUE })
  })
})

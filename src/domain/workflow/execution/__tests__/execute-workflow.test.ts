import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowEdge } from '../../models/workflow-edge'
import { executeWorkflow } from '../execute-workflow'

function createWorkflow(nodes: Workflow['nodes'], edges: WorkflowEdge[] = []): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'Workflow for execution tests',
    nodes,
    edges,
    createdAt: '2026-12-12T00:00:00.000Z',
    updatedAt: '2026-12-12T00:00:00.000Z',
  }
}

describe('executeWorkflow', () => {
  it('should execute a valid workflow from Start to End', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: {
        initialValues: {
          count: 10,
          username: 'malih',
        },
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, endNode],
      [{ id: 'edge-1', source: startNode.id, target: endNode.id }],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({
      count: 10,
      username: 'malih',
    })
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'end-1': 'success',
    })
    expect(result.validationErrors).toEqual([])
    expect(result.logs.map((log) => log.event)).toEqual([
      'started',
      'succeeded',
      'started',
      'succeeded',
    ])

    expect(result.trace).toEqual([
      {
        nodeId: 'start-1',
        index: 0,
        status: 'success',
        contextBefore: {},
        contextAfter: {
          count: 10,
          username: 'malih',
        },
      },
      {
        nodeId: 'end-1',
        index: 1,
        status: 'success',
        contextBefore: {
          count: 10,
          username: 'malih',
        },
        contextAfter: {
          count: 10,
          username: 'malih',
        },
      },
    ])
  })

  it('should not execute an invalid workflow', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: {
        initialValues: {
          count: 10,
        },
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow([startNode, endNode])

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('invalid')
    expect(result.variables).toEqual({})
    expect(result.nodeStatuses).toEqual({
      'start-1': 'pending',
      'end-1': 'pending',
    })
    expect(result.logs).toEqual([])
    expect(result.validationErrors.length).toBeGreaterThan(0)
  })

  it('should execute an Action node between Start and End', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: {
        initialValues: {
          count: 10,
        },
      },
    }

    const actionNode: Workflow['nodes'][number] = {
      id: 'action-1',
      type: 'action',
      label: 'Increment Count',
      position: { x: 0, y: 0 },
      config: {
        operation: 'increment-number',
        variableName: 'count',
        amount: 5,
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, actionNode, endNode],
      [
        { id: 'edge-1', source: startNode.id, target: actionNode.id },
        { id: 'edge-2', source: actionNode.id, target: endNode.id },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({ count: 15 })
    expect(result.trace).toEqual([
      {
        nodeId: 'start-1',
        index: 0,
        status: 'success',
        contextBefore: {},
        contextAfter: { count: 10 },
      },
      {
        nodeId: 'action-1',
        index: 1,
        status: 'success',
        contextBefore: { count: 10 },
        contextAfter: { count: 15 },
      },
      {
        nodeId: 'end-1',
        index: 2,
        status: 'success',
        contextBefore: { count: 15 },
        contextAfter: { count: 15 },
      },
    ])
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'action-1': 'success',
      'end-1': 'success',
    })
    expect(result.validationErrors).toEqual([])
    expect(result.logs.map((log) => log.nodeId)).toEqual([
      'start-1',
      'start-1',
      'action-1',
      'action-1',
      'end-1',
      'end-1',
    ])
  })

  it('should stop execution immediately when an Action node fails', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: {
        initialValues: {
          count: 10,
        },
      },
    }

    const firstActionNode: Workflow['nodes'][number] = {
      id: 'action-1',
      type: 'action',
      label: 'Increment Count',
      position: { x: 0, y: 0 },
      config: {
        operation: 'increment-number',
        variableName: 'count',
        amount: 5,
      },
    }

    const failingActionNode: Workflow['nodes'][number] = {
      id: 'action-2',
      type: 'action',
      label: 'Increment Missing Variable',
      position: { x: 0, y: 0 },
      config: {
        operation: 'increment-number',
        variableName: 'missing',
        amount: 1,
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, firstActionNode, failingActionNode, endNode],
      [
        { id: 'edge-1', source: startNode.id, target: firstActionNode.id },
        { id: 'edge-2', source: firstActionNode.id, target: failingActionNode.id },
        { id: 'edge-3', source: failingActionNode.id, target: endNode.id },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('failed')

    if (result.status !== 'failed') {
      throw new Error('Expected workflow execution to fail')
    }

    expect(result.variables).toEqual({ count: 15 })

    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'action-1': 'success',
      'action-2': 'failed',
      'end-1': 'skipped',
    })

    expect(result.error).toEqual({
      code: 'UNDEFINED_VARIABLE',
      message: 'Variable "missing" is not defined',
      nodeId: 'action-2',
    })

    expect(result.trace).toContainEqual({
      nodeId: 'action-2',
      index: 2,
      status: 'failed',
      contextBefore: { count: 15 },
      contextAfter: { count: 15 },
      error: {
        code: 'UNDEFINED_VARIABLE',
        message: 'Variable "missing" is not defined',
        nodeId: 'action-2',
      },
    })

    expect(result.logs.map((log) => log.event)).toEqual([
      'started',
      'succeeded',
      'started',
      'succeeded',
      'started',
      'failed',
      'skipped',
    ])

    expect(result.logs.at(-1)).toMatchObject({
      nodeId: 'end-1',
      event: 'skipped',
    })
  })

  it('should follow edge connections regardless of node array order', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: {
        initialValues: {
          count: 10,
        },
      },
    }

    const actionNode: Workflow['nodes'][number] = {
      id: 'action-1',
      type: 'action',
      label: 'Increment Count',
      position: { x: 0, y: 0 },
      config: {
        operation: 'increment-number',
        variableName: 'count',
        amount: 5,
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [endNode, actionNode, startNode],
      [
        { id: 'edge-1', source: startNode.id, target: actionNode.id },
        { id: 'edge-2', source: actionNode.id, target: endNode.id },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({ count: 15 })
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'action-1': 'success',
      'end-1': 'success',
    })
    expect(result.logs.map((log) => log.nodeId)).toEqual([
      'start-1',
      'start-1',
      'action-1',
      'action-1',
      'end-1',
      'end-1',
    ])
  })

  it('should execute the selected true branch and skip the false branch', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: { initialValues: { score: 75 } },
    }

    const conditionNode: Workflow['nodes'][number] = {
      id: 'condition-1',
      type: 'condition',
      label: 'Check Score',
      position: { x: 0, y: 0 },
      config: {
        operator: 'greater-than',
        leftOperand: { kind: 'variable', variableName: 'score' },
        rightOperand: { kind: 'literal', value: 50 },
      },
    }

    const trueAction: Workflow['nodes'][number] = {
      id: 'action-true',
      type: 'action',
      label: 'Passed',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'passed',
      },
    }

    const falseAction: Workflow['nodes'][number] = {
      id: 'action-false',
      type: 'action',
      label: 'Failed',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'failed',
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, conditionNode, trueAction, falseAction, endNode],
      [
        { id: 'edge-1', source: 'start-1', target: 'condition-1' },
        { id: 'edge-2', source: 'condition-1', target: 'action-true', branch: 'true' },
        { id: 'edge-3', source: 'condition-1', target: 'action-false', branch: 'false' },
        { id: 'edge-4', source: 'action-true', target: 'end-1' },
        { id: 'edge-5', source: 'action-false', target: 'end-1' },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({ score: 75, result: 'passed' })
    expect(result.trace).toContainEqual({
      nodeId: 'condition-1',
      index: 1,
      status: 'success',
      contextBefore: { score: 75 },
      contextAfter: { score: 75 },
      branchTaken: 'true',
    })
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'condition-1': 'success',
      'action-true': 'success',
      'action-false': 'skipped',
      'end-1': 'success',
    })
  })

  it('should execute the selected false branch and skip the true branch', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: { initialValues: { score: 25 } },
    }

    const conditionNode: Workflow['nodes'][number] = {
      id: 'condition-1',
      type: 'condition',
      label: 'Check Score',
      position: { x: 0, y: 0 },
      config: {
        operator: 'greater-than',
        leftOperand: { kind: 'variable', variableName: 'score' },
        rightOperand: { kind: 'literal', value: 50 },
      },
    }

    const trueAction: Workflow['nodes'][number] = {
      id: 'action-true',
      type: 'action',
      label: 'Passed',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'passed',
      },
    }

    const falseAction: Workflow['nodes'][number] = {
      id: 'action-false',
      type: 'action',
      label: 'Failed',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'failed',
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, conditionNode, trueAction, falseAction, endNode],
      [
        { id: 'edge-1', source: 'start-1', target: 'condition-1' },
        { id: 'edge-2', source: 'condition-1', target: 'action-true', branch: 'true' },
        { id: 'edge-3', source: 'condition-1', target: 'action-false', branch: 'false' },
        { id: 'edge-4', source: 'action-true', target: 'end-1' },
        { id: 'edge-5', source: 'action-false', target: 'end-1' },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({ score: 25, result: 'failed' })
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'condition-1': 'success',
      'action-true': 'skipped',
      'action-false': 'success',
      'end-1': 'success',
    })
  })

  it('should execute only the End node on the selected branch', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: { initialValues: { score: 75 } },
    }

    const conditionNode: Workflow['nodes'][number] = {
      id: 'condition-1',
      type: 'condition',
      label: 'Check Score',
      position: { x: 0, y: 0 },
      config: {
        operator: 'greater-than',
        leftOperand: { kind: 'variable', variableName: 'score' },
        rightOperand: { kind: 'literal', value: 50 },
      },
    }

    const trueEndNode: Workflow['nodes'][number] = {
      id: 'end-true',
      type: 'end',
      label: 'True End',
      position: { x: 0, y: 0 },
    }

    const falseEndNode: Workflow['nodes'][number] = {
      id: 'end-false',
      type: 'end',
      label: 'False End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, conditionNode, trueEndNode, falseEndNode],
      [
        { id: 'edge-1', source: 'start-1', target: 'condition-1' },
        { id: 'edge-2', source: 'condition-1', target: 'end-true', branch: 'true' },
        { id: 'edge-3', source: 'condition-1', target: 'end-false', branch: 'false' },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'condition-1': 'success',
      'end-true': 'success',
      'end-false': 'skipped',
    })
  })

  it('should execute a shared downstream node reachable from both branches', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: { initialValues: { score: 75 } },
    }

    const conditionNode: Workflow['nodes'][number] = {
      id: 'condition-1',
      type: 'condition',
      label: 'Check Score',
      position: { x: 0, y: 0 },
      config: {
        operator: 'greater-than',
        leftOperand: { kind: 'variable', variableName: 'score' },
        rightOperand: { kind: 'literal', value: 50 },
      },
    }

    const trueAction: Workflow['nodes'][number] = {
      id: 'action-true',
      type: 'action',
      label: 'True Branch',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'branch',
        value: 'true',
      },
    }

    const falseAction: Workflow['nodes'][number] = {
      id: 'action-false',
      type: 'action',
      label: 'False Branch',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'branch',
        value: 'false',
      },
    }

    const sharedAction: Workflow['nodes'][number] = {
      id: 'action-shared',
      type: 'action',
      label: 'Shared Action',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'completed',
        value: true,
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, conditionNode, trueAction, falseAction, sharedAction, endNode],
      [
        { id: 'edge-1', source: 'start-1', target: 'condition-1' },
        { id: 'edge-2', source: 'condition-1', target: 'action-true', branch: 'true' },
        { id: 'edge-3', source: 'condition-1', target: 'action-false', branch: 'false' },
        { id: 'edge-4', source: 'action-true', target: 'action-shared' },
        { id: 'edge-5', source: 'action-false', target: 'action-shared' },
        { id: 'edge-6', source: 'action-shared', target: 'end-1' },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('success')
    expect(result.variables).toEqual({
      score: 75,
      branch: 'true',
      completed: true,
    })
    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'condition-1': 'success',
      'action-true': 'success',
      'action-false': 'skipped',
      'action-shared': 'success',
      'end-1': 'success',
    })
  })

  it('should stop execution immediately when a Condition node fails', () => {
    const startNode: Workflow['nodes'][number] = {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 0, y: 0 },
      config: { initialValues: {} },
    }

    const conditionNode: Workflow['nodes'][number] = {
      id: 'condition-1',
      type: 'condition',
      label: 'Check Missing Variable',
      position: { x: 0, y: 0 },
      config: {
        operator: 'greater-than',
        leftOperand: { kind: 'variable', variableName: 'missing' },
        rightOperand: { kind: 'literal', value: 10 },
      },
    }

    const trueAction: Workflow['nodes'][number] = {
      id: 'action-true',
      type: 'action',
      label: 'True Branch',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'true',
      },
    }

    const falseAction: Workflow['nodes'][number] = {
      id: 'action-false',
      type: 'action',
      label: 'False Branch',
      position: { x: 0, y: 0 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'false',
      },
    }

    const endNode: Workflow['nodes'][number] = {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 0, y: 0 },
    }

    const workflow = createWorkflow(
      [startNode, conditionNode, trueAction, falseAction, endNode],
      [
        { id: 'edge-1', source: 'start-1', target: 'condition-1' },
        { id: 'edge-2', source: 'condition-1', target: 'action-true', branch: 'true' },
        { id: 'edge-3', source: 'condition-1', target: 'action-false', branch: 'false' },
        { id: 'edge-4', source: 'action-true', target: 'end-1' },
        { id: 'edge-5', source: 'action-false', target: 'end-1' },
      ],
    )

    const result = executeWorkflow(workflow)

    expect(result.status).toBe('failed')

    if (result.status !== 'failed') {
      throw new Error('Expected workflow execution to fail')
    }

    expect(result.variables).toEqual({})

    expect(result.nodeStatuses).toEqual({
      'start-1': 'success',
      'condition-1': 'failed',
      'action-true': 'skipped',
      'action-false': 'skipped',
      'end-1': 'skipped',
    })

    expect(result.error).toEqual({
      code: 'UNDEFINED_VARIABLE',
      message: 'Variable "missing" is not defined',
      nodeId: 'condition-1',
    })

    expect(result.trace).toContainEqual({
      nodeId: 'condition-1',
      index: 1,
      status: 'failed',
      contextBefore: {},
      contextAfter: {},
      error: {
        code: 'UNDEFINED_VARIABLE',
        message: 'Variable "missing" is not defined',
        nodeId: 'condition-1',
      },
    })

    expect(result.logs.map((log) => log.event)).toEqual([
      'started',
      'succeeded',
      'started',
      'failed',
      'skipped',
      'skipped',
      'skipped',
    ])
  })
})

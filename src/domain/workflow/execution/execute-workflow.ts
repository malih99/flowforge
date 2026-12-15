import type { Workflow } from '../models/workflow'
import type { WorkflowEdge } from '../models/workflow-edge'
import type { WorkflowNode } from '../models/workflow-node'
import { validateWorkflow } from '../validation/validate-workflow'
import { evaluateCondition } from './evaluate-condition'
import { executeActionNode } from './execute-action-node'
import type { ExecutionError } from './types/execution-error'
import type { ExecutionLogEntry } from './types/execution-log'
import type { ExecutionResult } from './types/execution-result'
import type { ExecutionStatus } from './types/execution-status'
import type { TraceStep } from './types/trace-step'
import type { ConditionBranch } from '../types/condition-branch'
import { getReachableNodeIds } from '../graph/get-reachable-node-ids'

type FailedExecutionResult = Extract<ExecutionResult, { status: 'failed' }>

function skipPendingNodes(
  nodes: WorkflowNode[],
  nodeStatuses: Record<string, ExecutionStatus>,
  addLog: (nodeId: string, event: ExecutionLogEntry['event'], message: string) => void,
  shouldSkip: (node: WorkflowNode) => boolean,
  getMessage: (node: WorkflowNode) => string,
): void {
  for (const node of nodes) {
    if (nodeStatuses[node.id] === 'pending' && shouldSkip(node)) {
      nodeStatuses[node.id] = 'skipped'
      addLog(node.id, 'skipped', getMessage(node))
    }
  }
}

function buildFailureResult(
  variables: ExecutionResult['variables'],
  nodeStatuses: Record<string, ExecutionStatus>,
  logs: ExecutionLogEntry[],
  trace: TraceStep[],
  error: ExecutionError,
): FailedExecutionResult {
  return {
    status: 'failed',
    variables,
    nodeStatuses,
    logs,
    trace,
    validationErrors: [],
    error,
  }
}

export function executeWorkflow(workflow: Workflow): ExecutionResult {
  const validationResult = validateWorkflow(workflow)

  const nodeStatuses: Record<string, ExecutionStatus> = {}

  for (const node of workflow.nodes) {
    if (!(node.id in nodeStatuses)) {
      nodeStatuses[node.id] = 'pending'
    }
  }

  if (!validationResult.isValid) {
    return {
      status: 'invalid',
      variables: {},
      nodeStatuses,
      logs: [],
      trace: [],
      validationErrors: validationResult.errors,
    }
  }

  const variables: ExecutionResult['variables'] = {}
  const logs: ExecutionLogEntry[] = []
  let sequence = 1
  const trace: TraceStep[] = []
  const maxSteps = workflow.nodes.length

  const addLog = (nodeId: string, event: ExecutionLogEntry['event'], message: string) => {
    logs.push({
      sequence: sequence++,
      nodeId,
      event,
      message,
    })
  }

  const nodesById = new Map(workflow.nodes.map((node) => [node.id, node]))

  const outgoingEdgesBySource = new Map<string, WorkflowEdge[]>()

  for (const edge of workflow.edges) {
    const outgoingEdges = outgoingEdgesBySource.get(edge.source) ?? []

    outgoingEdges.push(edge)
    outgoingEdgesBySource.set(edge.source, outgoingEdges)
  }

  const outgoingNodeIdsBySource = new Map<string, string[]>()

  for (const edge of workflow.edges) {
    const outgoingNodeIds = outgoingNodeIdsBySource.get(edge.source) ?? []

    outgoingNodeIds.push(edge.target)
    outgoingNodeIdsBySource.set(edge.source, outgoingNodeIds)
  }

  const startNode = workflow.nodes.find((node) => node.type === 'start')

  if (!startNode) {
    throw new Error('Validated workflow must contain a Start node')
  }

  let currentNode: WorkflowNode = startNode

  while (true) {
    if (trace.length >= maxSteps) {
      const executionError: ExecutionError = {
        code: 'MAX_STEPS_EXCEEDED',
        message: `Workflow execution exceeded the maximum step limit of ${maxSteps}`,
        nodeId: currentNode.id,
      }

      skipPendingNodes(
        workflow.nodes,
        nodeStatuses,
        addLog,
        () => true,
        (node) =>
          node.id === currentNode.id
            ? 'Node execution skipped because maximum step limit was exceeded'
            : 'Node execution skipped',
      )

      return buildFailureResult(variables, nodeStatuses, logs, trace, executionError)
    }

    addLog(currentNode.id, 'started', `${currentNode.type} node execution started`)

    let executionError: ExecutionError | null = null
    let nextEdge: WorkflowEdge | undefined
    let nextNode: WorkflowNode | undefined
    let nodesToSkip: Set<string> = new Set()

    const contextBefore = { ...variables }
    let branchTaken: ConditionBranch | undefined

    switch (currentNode.type) {
      case 'start': {
        Object.assign(variables, currentNode.config.initialValues)

        nextEdge = outgoingEdgesBySource.get(currentNode.id)?.[0]
        break
      }

      case 'action': {
        executionError = executeActionNode(currentNode, variables)

        if (!executionError) {
          nextEdge = outgoingEdgesBySource.get(currentNode.id)?.[0]
        }

        break
      }

      case 'condition': {
        const evaluation = evaluateCondition(currentNode, variables)

        if ('error' in evaluation) {
          executionError = evaluation.error
          break
        }

        const selectedBranch = evaluation.value ? 'true' : 'false'
        const unselectedBranch = evaluation.value ? 'false' : 'true'

        branchTaken = selectedBranch

        const outgoingEdges = outgoingEdgesBySource.get(currentNode.id) ?? []

        nextEdge = outgoingEdges.find((edge) => edge.branch === selectedBranch)

        const unselectedEdge = outgoingEdges.find((edge) => edge.branch === unselectedBranch)

        if (!nextEdge || !unselectedEdge) {
          executionError = {
            code: 'INVALID_EXECUTION_PATH',
            message: `Condition node "${currentNode.id}" does not have valid branch connections`,
            nodeId: currentNode.id,
          }

          break
        }

        const selectedReachableNodeIds = getReachableNodeIds(
          outgoingNodeIdsBySource,
          nextEdge.target,
        )

        const unselectedReachableNodeIds = getReachableNodeIds(
          outgoingNodeIdsBySource,
          unselectedEdge.target,
        )

        nodesToSkip = new Set(
          [...unselectedReachableNodeIds].filter((nodeId) => !selectedReachableNodeIds.has(nodeId)),
        )

        break
      }

      case 'end': {
        nodeStatuses[currentNode.id] = 'success'

        addLog(currentNode.id, 'succeeded', 'End node execution completed')

        trace.push({
          nodeId: currentNode.id,
          index: trace.length,
          status: 'success',
          contextBefore,
          contextAfter: { ...variables },
        })

        return {
          status: 'success',
          variables,
          nodeStatuses,
          logs,
          trace,
          validationErrors: [],
        }
      }
    }

    if (!executionError) {
      if (!nextEdge) {
        executionError = {
          code: 'INVALID_EXECUTION_PATH',
          message: `No outgoing connection found for node "${currentNode.id}"`,
          nodeId: currentNode.id,
        }
      } else {
        nextNode = nodesById.get(nextEdge.target)

        if (!nextNode) {
          executionError = {
            code: 'INVALID_EXECUTION_PATH',
            message: `Target node "${nextEdge.target}" was not found`,
            nodeId: currentNode.id,
          }
        }
      }
    }

    if (executionError) {
      nodeStatuses[currentNode.id] = 'failed'

      addLog(currentNode.id, 'failed', executionError.message)

      trace.push({
        nodeId: currentNode.id,
        index: trace.length,
        status: 'failed',
        contextBefore,
        contextAfter: { ...variables },
        ...(branchTaken !== undefined ? { branchTaken } : {}),
        error: executionError,
      })

      skipPendingNodes(
        workflow.nodes,
        nodeStatuses,
        addLog,
        () => true,
        () => 'Node execution skipped',
      )

      return buildFailureResult(variables, nodeStatuses, logs, trace, executionError)
    }

    trace.push({
      nodeId: currentNode.id,
      index: trace.length,
      status: 'success',
      contextBefore,
      contextAfter: { ...variables },
      ...(branchTaken !== undefined ? { branchTaken } : {}),
    })

    nodeStatuses[currentNode.id] = 'success'

    addLog(currentNode.id, 'succeeded', `${currentNode.type} node execution completed`)

    skipPendingNodes(
      workflow.nodes,
      nodeStatuses,
      addLog,
      (node) => nodesToSkip.has(node.id),
      () => 'Node belongs to an unselected condition branch',
    )

    if (!nextNode) {
      throw new Error('Execution path must resolve to a valid next node')
    }

    currentNode = nextNode
  }
}

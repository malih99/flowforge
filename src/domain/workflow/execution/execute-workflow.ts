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

function getReachableNodeIds(
  startNodeId: string,
  outgoingEdgesBySource: Map<string, WorkflowEdge[]>,
): Set<string> {
  const reachableNodeIds = new Set<string>()
  const pendingNodeIds = [startNodeId]

  while (pendingNodeIds.length > 0) {
    const nodeId = pendingNodeIds.pop()

    if (!nodeId || reachableNodeIds.has(nodeId)) {
      continue
    }

    reachableNodeIds.add(nodeId)

    const outgoingEdges = outgoingEdgesBySource.get(nodeId) ?? []

    for (const edge of outgoingEdges) {
      pendingNodeIds.push(edge.target)
    }
  }

  return reachableNodeIds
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
      validationErrors: validationResult.errors,
    }
  }

  const variables: ExecutionResult['variables'] = {}
  const logs: ExecutionLogEntry[] = []
  let sequence = 1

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

  const startNode = workflow.nodes.find((node) => node.type === 'start')

  if (!startNode) {
    throw new Error('Validated workflow must contain a Start node')
  }

  let currentNode: WorkflowNode = startNode

  while (true) {
    nodeStatuses[currentNode.id] = 'running'

    addLog(currentNode.id, 'started', `${currentNode.type} node execution started`)

    let executionError: ExecutionError | null = null
    let nextEdge: WorkflowEdge | undefined
    let nextNode: WorkflowNode | undefined
    let nodesToSkip: Set<string> = new Set()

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

        const selectedReachableNodeIds = getReachableNodeIds(nextEdge.target, outgoingEdgesBySource)

        const unselectedReachableNodeIds = getReachableNodeIds(
          unselectedEdge.target,
          outgoingEdgesBySource,
        )

        nodesToSkip = new Set(
          [...unselectedReachableNodeIds].filter((nodeId) => !selectedReachableNodeIds.has(nodeId)),
        )

        break
      }

      case 'end': {
        nodeStatuses[currentNode.id] = 'success'

        addLog(currentNode.id, 'succeeded', 'End node execution completed')

        return {
          status: 'success',
          variables,
          nodeStatuses,
          logs,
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

      for (const node of workflow.nodes) {
        if (nodeStatuses[node.id] === 'pending') {
          nodeStatuses[node.id] = 'skipped'

          addLog(node.id, 'skipped', 'Node execution skipped')
        }
      }

      return {
        status: 'failed',
        variables,
        nodeStatuses,
        logs,
        validationErrors: [],
        error: executionError,
      }
    }

    nodeStatuses[currentNode.id] = 'success'

    addLog(currentNode.id, 'succeeded', `${currentNode.type} node execution completed`)

    for (const node of workflow.nodes) {
      if (nodesToSkip.has(node.id) && nodeStatuses[node.id] === 'pending') {
        nodeStatuses[node.id] = 'skipped'

        addLog(node.id, 'skipped', 'Node belongs to an unselected condition branch')
      }
    }

    if (!nextNode) {
      throw new Error('Execution path must resolve to a valid next node')
    }

    currentNode = nextNode
  }
}

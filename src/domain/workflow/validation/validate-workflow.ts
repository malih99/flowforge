import type { Workflow } from '../models/workflow'
import type { ValidationError } from './validation-error'
import type { ValidationResult } from './validation-result'
import { validateNodeConfig } from './validate-node-config'
import { createAdjacencyMap, findUnreachableNodeIds, hasCycle } from './validation-utils'

export function validateWorkflow(workflow: Workflow): ValidationResult {
  const errors: ValidationError[] = []

  const startNodes = workflow.nodes.filter((node) => node.type === 'start')
  const endNodes = workflow.nodes.filter((node) => node.type === 'end')

  if (startNodes.length === 0) {
    errors.push({
      code: 'MISSING_START_NODE',
      message: 'Workflow must contain exactly one Start node.',
    })
  }

  if (startNodes.length > 1) {
    errors.push({
      code: 'MULTIPLE_START_NODES',
      message: 'Workflow cannot contain more than one Start node.',
    })
  }

  if (endNodes.length === 0) {
    errors.push({
      code: 'MISSING_END_NODE',
      message: 'Workflow must contain at least one End node.',
    })
  }

  const nodeIds = new Set<string>()
  const duplicateNodeIds = new Set<string>()

  for (const node of workflow.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push({
        code: 'DUPLICATE_NODE_ID',
        message: `Node ID "${node.id}" is duplicated.`,
        nodeId: node.id,
      })

      duplicateNodeIds.add(node.id)
      continue
    }

    nodeIds.add(node.id)
  }

  const nodesById = new Map(
    workflow.nodes.filter((node) => !duplicateNodeIds.has(node.id)).map((node) => [node.id, node]),
  )

  for (const node of nodesById.values()) {
    errors.push(...validateNodeConfig(node))
  }

  const edgeIds = new Set<string>()
  const connections = new Set<string>()

  for (const edge of workflow.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push({
        code: 'DUPLICATE_EDGE_ID',
        message: `Edge ID "${edge.id}" is duplicated.`,
        edgeId: edge.id,
      })
    } else {
      edgeIds.add(edge.id)
    }

    const sourceNode = nodesById.get(edge.source)
    const targetNode = nodesById.get(edge.target)

    if (!sourceNode) {
      errors.push({
        code: 'INVALID_EDGE_SOURCE',
        message: `Edge source "${edge.source}" does not reference an existing Node.`,
        edgeId: edge.id,
      })
    }

    if (!targetNode) {
      errors.push({
        code: 'INVALID_EDGE_TARGET',
        message: `Edge target "${edge.target}" does not reference an existing Node.`,
        edgeId: edge.id,
      })
    }

    if (edge.source === edge.target) {
      errors.push({
        code: 'SELF_CONNECTION',
        message: `Node "${edge.source}" cannot connect to itself.`,
        nodeId: edge.source,
        edgeId: edge.id,
      })
    }

    if (sourceNode && edge.branch !== undefined) {
      if (sourceNode.type !== 'condition') {
        errors.push({
          code: 'INVALID_BRANCH',
          message: `Only Condition nodes can define an outgoing branch.`,
          nodeId: sourceNode.id,
          edgeId: edge.id,
        })
      } else if (edge.branch !== 'true' && edge.branch !== 'false') {
        errors.push({
          code: 'INVALID_BRANCH',
          message: `Condition node "${sourceNode.id}" has an invalid branch.`,
          nodeId: sourceNode.id,
          edgeId: edge.id,
        })
      }
    }

    if (sourceNode && targetNode && edge.source !== edge.target) {
      const connectionKey = JSON.stringify([edge.source, edge.target, edge.branch ?? null])

      if (connections.has(connectionKey)) {
        errors.push({
          code: 'DUPLICATE_CONNECTION',
          message: `Connection from "${edge.source}" to "${edge.target}" is duplicated.`,
          nodeId: edge.source,
          edgeId: edge.id,
        })
      } else {
        connections.add(connectionKey)
      }
    }
  }

  for (const node of nodesById.values()) {
    const outgoingEdges = workflow.edges.filter((edge) => edge.source === node.id)

    if (node.type === 'end') {
      if (outgoingEdges.length > 0) {
        errors.push({
          code: 'END_NODE_HAS_OUTPUT',
          message: `End node "${node.id}" cannot have outgoing edges.`,
          nodeId: node.id,
        })
      }

      continue
    }

    if (node.type === 'start' || node.type === 'action') {
      const validOutgoingEdges = outgoingEdges.filter((edge) => {
        const targetNode = nodesById.get(edge.target)

        return targetNode !== undefined && edge.source !== edge.target && edge.branch === undefined
      })

      if (validOutgoingEdges.length !== 1) {
        errors.push({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          message: `${node.type === 'start' ? 'Start' : 'Action'} node "${node.id}" must have exactly one valid outgoing edge.`,
          nodeId: node.id,
        })
      }
    }
  }

  const conditionBranchCounts = new Map<
    string,
    {
      trueCount: number
      falseCount: number
    }
  >()

  for (const node of nodesById.values()) {
    if (node.type === 'condition') {
      conditionBranchCounts.set(node.id, {
        trueCount: 0,
        falseCount: 0,
      })
    }
  }

  for (const edge of workflow.edges) {
    const sourceNode = nodesById.get(edge.source)
    const targetNode = nodesById.get(edge.target)

    if (
      !sourceNode ||
      sourceNode.type !== 'condition' ||
      !targetNode ||
      edge.source === edge.target
    ) {
      continue
    }

    const branchCounts = conditionBranchCounts.get(sourceNode.id)

    if (!branchCounts) {
      continue
    }

    if (edge.branch === 'true') {
      branchCounts.trueCount += 1
    }
    if (edge.branch === 'false') {
      branchCounts.falseCount += 1
    }
  }

  for (const [nodeId, branchCounts] of conditionBranchCounts) {
    if (branchCounts.trueCount === 0) {
      errors.push({
        code: 'MISSING_TRUE_BRANCH',
        message: `Condition node "${nodeId}" must have a true branch.`,
        nodeId,
      })
    }

    if (branchCounts.trueCount > 1) {
      errors.push({
        code: 'DUPLICATE_TRUE_BRANCH',
        message: `Condition node "${nodeId}" cannot have more than one true branch.`,
        nodeId,
      })
    }

    if (branchCounts.falseCount === 0) {
      errors.push({
        code: 'MISSING_FALSE_BRANCH',
        message: `Condition node "${nodeId}" must have a false branch.`,
        nodeId,
      })
    }

    if (branchCounts.falseCount > 1) {
      errors.push({
        code: 'DUPLICATE_FALSE_BRANCH',
        message: `Condition node "${nodeId}" cannot have more than one false branch.`,
        nodeId,
      })
    }
  }

  const uniqueNodes = Array.from(nodesById.values())

  const adjacencyMap = createAdjacencyMap(uniqueNodes, workflow.edges)

  if (hasCycle(adjacencyMap)) {
    errors.push({
      code: 'CYCLE_DETECTED',
      message: 'Workflow cannot contain cycles.',
    })
  }

  const validStartNodes = uniqueNodes.filter((node) => node.type === 'start')

  const [startNode] = validStartNodes

  if (validStartNodes.length === 1 && startNode) {
    const unreachableNodeIds = findUnreachableNodeIds(adjacencyMap, startNode.id)

    for (const nodeId of unreachableNodeIds) {
      errors.push({
        code: 'UNREACHABLE_NODE',
        message: `Node "${nodeId}" is not reachable from the Start node.`,
        nodeId,
      })
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

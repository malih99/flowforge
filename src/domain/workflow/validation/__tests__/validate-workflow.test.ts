import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowEdge } from '../../models/workflow-edge'
import { validateWorkflow } from '../validate-workflow'

const startNode: Workflow['nodes'][number] = {
  id: 'start-1',
  type: 'start',
  label: 'Start',
  position: { x: 0, y: 0 },
  config: {
    initialValues: {},
  },
}

const endNode: Workflow['nodes'][number] = {
  id: 'end-1',
  type: 'end',
  label: 'End',
  position: { x: 0, y: 0 },
}

const conditionNode: Workflow['nodes'][number] = {
  id: 'condition-1',
  type: 'condition',
  label: 'Condition',
  position: { x: 0, y: 0 },
  config: {
    operator: 'equal',
    leftOperand: {
      kind: 'literal',
      value: 10,
    },
    rightOperand: {
      kind: 'literal',
      value: 10,
    },
  },
}

function createWorkflow(nodes: Workflow['nodes'], edges: WorkflowEdge[] = []): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'Workflow for validation tests',
    nodes,
    edges,
    createdAt: '2026-12-10T00:00:00.000Z',
    updatedAt: '2026-12-10T00:00:00.000Z',
  }
}

describe('validateWorkflow', () => {
  describe('Node structure', () => {
    it('should return valid when workflow has exactly one Start and at least one End', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: endNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('should report an Action node without an outgoing edge', () => {
      const actionNode: Workflow['nodes'][number] = {
        id: 'action-1',
        type: 'action',
        label: 'Action',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: 'count',
          value: 1,
        },
      }

      const workflow = createWorkflow(
        [startNode, actionNode, endNode],
        [{ id: 'edge-1', source: startNode.id, target: actionNode.id }],
      )

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: actionNode.id,
        }),
      )
    })

    it('should report an Action node with multiple outgoing edges', () => {
      const actionNode: Workflow['nodes'][number] = {
        id: 'action-1',
        type: 'action',
        label: 'Action',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: 'count',
          value: 1,
        },
      }

      const secondEndNode: Workflow['nodes'][number] = {
        ...endNode,
        id: 'end-2',
      }

      const edges: WorkflowEdge[] = [
        { id: 'edge-1', source: startNode.id, target: actionNode.id },
        { id: 'edge-2', source: actionNode.id, target: endNode.id },
        { id: 'edge-3', source: actionNode.id, target: secondEndNode.id },
      ]

      const workflow = createWorkflow([startNode, actionNode, endNode, secondEndNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: actionNode.id,
        }),
      )
    })

    it('should report missing Start node', () => {
      const workflow = createWorkflow([endNode])

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MISSING_START_NODE',
        }),
      )
    })

    it('should report multiple Start nodes', () => {
      const secondStartNode: Workflow['nodes'][number] = {
        ...startNode,
        id: 'start-2',
      }

      const workflow = createWorkflow([startNode, secondStartNode, endNode])

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MULTIPLE_START_NODES',
        }),
      )
    })

    it('should report missing End node', () => {
      const workflow = createWorkflow([startNode])

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MISSING_END_NODE',
        }),
      )
    })

    it('should report a Start node without an outgoing edge', () => {
      const workflow = createWorkflow([startNode, endNode])

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: startNode.id,
        }),
      )
    })

    it('should report a Start node with multiple outgoing edges', () => {
      const secondEndNode: Workflow['nodes'][number] = {
        ...endNode,
        id: 'end-2',
      }

      const edges: WorkflowEdge[] = [
        { id: 'edge-1', source: startNode.id, target: endNode.id },
        { id: 'edge-2', source: startNode.id, target: secondEndNode.id },
      ]

      const workflow = createWorkflow([startNode, endNode, secondEndNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: startNode.id,
        }),
      )
    })

    it('should report an End node with an outgoing edge', () => {
      const edges: WorkflowEdge[] = [
        { id: 'edge-1', source: startNode.id, target: endNode.id },
        { id: 'edge-2', source: endNode.id, target: startNode.id },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'END_NODE_HAS_OUTPUT',
          nodeId: endNode.id,
        }),
      )
    })

    it('should report an End node with an invalid outgoing target', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: endNode.id,
        },
        {
          id: 'edge-2',
          source: endNode.id,
          target: 'missing-node',
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_EDGE_TARGET',
          edgeId: 'edge-2',
        }),
      )

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'END_NODE_HAS_OUTPUT',
          nodeId: endNode.id,
        }),
      )
    })

    it('should report duplicate Node IDs', () => {
      const duplicateEndNode: Workflow['nodes'][number] = {
        ...endNode,
        id: startNode.id,
      }

      const workflow = createWorkflow([startNode, duplicateEndNode])

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'DUPLICATE_NODE_ID',
          nodeId: startNode.id,
        }),
      )
    })
  })

  describe('Edge structure', () => {
    it('should report duplicate Edge IDs', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: endNode.id,
        },
        {
          id: 'edge-1',
          source: endNode.id,
          target: startNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'DUPLICATE_EDGE_ID',
          edgeId: 'edge-1',
        }),
      )
    })

    it('should report an invalid Edge source', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: 'missing-node',
          target: endNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_EDGE_SOURCE',
          edgeId: 'edge-1',
        }),
      )
    })

    it('should report an invalid Edge target', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: 'missing-node',
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_EDGE_TARGET',
          edgeId: 'edge-1',
        }),
      )
    })

    it('should report self-connections', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: startNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'SELF_CONNECTION',
          nodeId: startNode.id,
          edgeId: 'edge-1',
        }),
      )
    })

    it('should not count an edge with an invalid target as a valid Start output', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: 'missing-node',
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: startNode.id,
        }),
      )
    })

    it('should not count a self-connection as a valid Start output', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: startNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: startNode.id,
        }),
      )
    })

    it('should report duplicate connections', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: endNode.id,
        },
        {
          id: 'edge-2',
          source: startNode.id,
          target: endNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'DUPLICATE_CONNECTION',
          nodeId: startNode.id,
          edgeId: 'edge-2',
        }),
      )
    })

    it('should report branches on non-Condition nodes', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: endNode.id,
          branch: 'true',
        },
      ]

      const workflow = createWorkflow([startNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_BRANCH',
          nodeId: startNode.id,
          edgeId: 'edge-1',
        }),
      )

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: startNode.id,
        }),
      )
    })

    it('should report an invalid branch on a Condition node', () => {
      const invalidBranchEdge = {
        id: 'edge-2',
        source: conditionNode.id,
        target: endNode.id,
        branch: 'unknown',
      } as unknown as WorkflowEdge

      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-3',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'true',
        },
        {
          id: 'edge-4',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
        invalidBranchEdge,
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_BRANCH',
          nodeId: conditionNode.id,
          edgeId: 'edge-2',
        }),
      )
    })

    it('should not count a branch with an invalid target', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: 'missing-node',
          branch: 'true',
        },
        {
          id: 'edge-3',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_EDGE_TARGET',
          edgeId: 'edge-2',
        }),
      )
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MISSING_TRUE_BRANCH',
          nodeId: conditionNode.id,
        }),
      )
    })

    it('should allow true and false branches to share the same target', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'true',
        },
        {
          id: 'edge-3',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('should report a missing true branch', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode], edges)
      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MISSING_TRUE_BRANCH',
          nodeId: conditionNode.id,
        }),
      )
    })

    it('should report a missing false branch', () => {
      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'true',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode], edges)
      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'MISSING_FALSE_BRANCH',
          nodeId: conditionNode.id,
        }),
      )
    })

    it('should report duplicate true branches', () => {
      const secondEndNode: Workflow['nodes'][number] = {
        ...endNode,
        id: 'end-2',
      }

      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'true',
        },
        {
          id: 'edge-3',
          source: conditionNode.id,
          target: secondEndNode.id,
          branch: 'true',
        },
        {
          id: 'edge-4',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode, secondEndNode], edges)
      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'DUPLICATE_TRUE_BRANCH',
          nodeId: conditionNode.id,
        }),
      )
    })

    it('should report duplicate false branches', () => {
      const secondEndNode: Workflow['nodes'][number] = {
        ...endNode,
        id: 'end-2',
      }

      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: conditionNode.id,
        },
        {
          id: 'edge-2',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'true',
        },
        {
          id: 'edge-3',
          source: conditionNode.id,
          target: endNode.id,
          branch: 'false',
        },
        {
          id: 'edge-4',
          source: conditionNode.id,
          target: secondEndNode.id,
          branch: 'false',
        },
      ]

      const workflow = createWorkflow([startNode, conditionNode, endNode, secondEndNode], edges)
      const result = validateWorkflow(workflow)

      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'DUPLICATE_FALSE_BRANCH',
          nodeId: conditionNode.id,
        }),
      )
    })
  })

  describe('Graph validation', () => {
    it('should report a cycle in the workflow', () => {
      const actionNode: Workflow['nodes'][number] = {
        id: 'action-1',
        type: 'action',
        label: 'Action',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: 'count',
          value: 1,
        },
      }

      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: actionNode.id,
        },
        {
          id: 'edge-2',
          source: actionNode.id,
          target: startNode.id,
        },
        {
          id: 'edge-3',
          source: actionNode.id,
          target: endNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, actionNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'CYCLE_DETECTED',
        }),
      )
    })

    it('should report nodes that are unreachable from Start', () => {
      const actionNode: Workflow['nodes'][number] = {
        id: 'action-1',
        type: 'action',
        label: 'Action',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: 'count',
          value: 1,
        },
      }

      const edges: WorkflowEdge[] = [
        {
          id: 'edge-1',
          source: startNode.id,
          target: actionNode.id,
        },
      ]

      const workflow = createWorkflow([startNode, actionNode, endNode], edges)

      const result = validateWorkflow(workflow)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          code: 'UNREACHABLE_NODE',
          nodeId: endNode.id,
        }),
      )
    })
  })
})

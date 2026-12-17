import { useState } from 'react'
import type { Connection } from '@xyflow/react'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import { connect } from '../../../domain/workflow/operations/connect'
import { disconnect } from '../../../domain/workflow/operations/disconnect'
import { moveNode } from '../../../domain/workflow/operations/move-node'
import { removeNode } from '../../../domain/workflow/operations/remove-node'
import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'

import { toCanvasEdge } from '../canvas/adapters/to-canvas-edge'
import { toCanvasNode } from '../canvas/adapters/to-canvas-node'
import { WorkflowCanvas } from '../canvas/components/workflow-canvas'

type WorkflowEditorProps = {
  initialWorkflow: Workflow
}

export function WorkflowEditor({ initialWorkflow }: WorkflowEditorProps) {
  const [workflow, setWorkflow] = useState(initialWorkflow)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)

  function updateWorkflow(operation: (current: Workflow) => Workflow) {
    const updatedAt = new Date().toISOString()

    setWorkflow((current) => {
      const updated = operation(current)

      if (updated === current) {
        return current
      }

      return {
        ...updated,
        updatedAt,
      }
    })
  }

  function handleConnect(connection: Connection) {
    const { source, target, sourceHandle } = connection

    if (!source || !target) {
      return
    }

    const branch = sourceHandle === 'true' || sourceHandle === 'false' ? sourceHandle : undefined

    const edge: WorkflowEdge = {
      id: crypto.randomUUID(),
      source,
      target,
      ...(branch !== undefined && { branch }),
    }

    updateWorkflow((current) => connect(current, edge))
  }

  function handleNodeDelete(nodeId: string) {
    setSelectedNodeId((current) => (current === nodeId ? null : current))
    setSelectedEdgeId(null)

    updateWorkflow((current) => removeNode(current, nodeId))
  }

  function handleEdgeDelete(edgeId: string) {
    setSelectedEdgeId((current) => (current === edgeId ? null : current))

    updateWorkflow((current) => disconnect(current, edgeId))
  }

  const nodes = workflow.nodes.map((node) => ({
    ...toCanvasNode(node),
    selected: node.id === selectedNodeId,
  }))

  const edges = workflow.edges.map((edge) => ({
    ...toCanvasEdge(edge),
    selected: edge.id === selectedEdgeId,
  }))

  return (
    <WorkflowCanvas
      nodes={nodes}
      edges={edges}
      onNodePositionChange={(nodeId, position) => {
        updateWorkflow((current) => moveNode(current, nodeId, position))
      }}
      onNodeSelectionChange={(nodeId, selected) => {
        setSelectedNodeId((current) => {
          if (selected) {
            return nodeId
          }

          return current === nodeId ? null : current
        })

        if (selected) {
          setSelectedEdgeId(null)
        }
      }}
      onEdgeSelectionChange={(edgeId, selected) => {
        setSelectedEdgeId((current) => {
          if (selected) {
            return edgeId
          }

          return current === edgeId ? null : current
        })

        if (selected) {
          setSelectedNodeId(null)
        }
      }}
      onConnect={handleConnect}
      onNodeDelete={handleNodeDelete}
      onEdgeDelete={handleEdgeDelete}
    />
  )
}

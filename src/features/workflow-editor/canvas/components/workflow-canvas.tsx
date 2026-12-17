import { ReactFlow } from '@xyflow/react'
import type { Connection, OnEdgesChange, OnNodesChange, XYPosition } from '@xyflow/react'

import './workflow-canvas.css'

import type { WorkflowCanvasEdge, WorkflowCanvasNode } from '../types'

import { ActionNodeView } from '../nodes/action-node'
import { ConditionNodeView } from '../nodes/condition-node'
import { EndNodeView } from '../nodes/end-node'
import { StartNodeView } from '../nodes/start-node'

const nodeTypes = {
  start: StartNodeView,
  action: ActionNodeView,
  condition: ConditionNodeView,
  end: EndNodeView,
}

function isValidWorkflowConnection(
  connection: Connection | WorkflowCanvasEdge,
  nodes: WorkflowCanvasNode[],
  edges: WorkflowCanvasEdge[],
): boolean {
  const { source, target, sourceHandle } = connection

  if (!source || !target || source === target) {
    return false
  }

  const sourceNode = nodes.find((node) => node.id === source)
  const targetNode = nodes.find((node) => node.id === target)

  if (!sourceNode || !targetNode) {
    return false
  }

  if (sourceNode.data.node.type === 'end' || targetNode.data.node.type === 'start') {
    return false
  }

  if (sourceNode.data.node.type === 'condition') {
    if (sourceHandle !== 'true' && sourceHandle !== 'false') {
      return false
    }
  } else if (sourceHandle != null) {
    return false
  }

  const isOutputOccupied = edges.some(
    (edge) => edge.source === source && (edge.sourceHandle ?? null) === (sourceHandle ?? null),
  )

  return !isOutputOccupied
}

type WorkflowCanvasProps = {
  nodes: WorkflowCanvasNode[]
  edges: WorkflowCanvasEdge[]
  onNodePositionChange: (nodeId: string, position: XYPosition) => void
  onNodeSelectionChange: (nodeId: string, selected: boolean) => void
  onEdgeSelectionChange: (edgeId: string, selected: boolean) => void
  onConnect: (connection: Connection) => void
  onNodeDelete: (nodeId: string) => void
  onEdgeDelete: (edgeId: string) => void
}

export function WorkflowCanvas({
  nodes,
  edges,
  onNodePositionChange,
  onNodeSelectionChange,
  onEdgeSelectionChange,
  onConnect,
  onNodeDelete,
  onEdgeDelete,
}: WorkflowCanvasProps) {
  const handleNodesChange: OnNodesChange<WorkflowCanvasNode> = (changes) => {
    changes.getByType('position').forEach((change) => {
      if (change.position) {
        onNodePositionChange(change.id, change.position)
      }
    })

    changes.getByType('select').forEach((change) => {
      onNodeSelectionChange(change.id, change.selected)
    })

    changes.getByType('remove').forEach((change) => {
      onNodeDelete(change.id)
    })
  }

  const handleEdgesChange: OnEdgesChange<WorkflowCanvasEdge> = (changes) => {
    changes.getByType('select').forEach((change) => {
      onEdgeSelectionChange(change.id, change.selected)
    })

    changes.getByType('remove').forEach((change) => {
      onEdgeDelete(change.id)
    })
  }

  return (
    <div className="workflow-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        isValidConnection={(connection) => isValidWorkflowConnection(connection, nodes, edges)}
        fitView
      />
    </div>
  )
}

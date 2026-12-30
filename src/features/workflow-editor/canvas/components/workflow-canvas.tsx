import { ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import { useEffect } from 'react'
import type { Connection, OnEdgesChange, OnNodesChange, XYPosition } from '@xyflow/react'

import './workflow-canvas.css'

import type { WorkflowNodeType } from '../../factories/create-workflow-node'

import type { WorkflowCanvasEdge, WorkflowCanvasNode } from '../types'

import { ActionNodeView } from '../nodes/action-node'
import { ConditionNodeView } from '../nodes/condition-node'
import { EndNodeView } from '../nodes/end-node'
import { StartNodeView } from '../nodes/start-node'

const NODE_DRAG_TYPE = 'application/flowforge-node-type'

const nodeTypes = {
  start: StartNodeView,
  action: ActionNodeView,
  condition: ConditionNodeView,
  end: EndNodeView,
}

const workflowNodeTypes: WorkflowNodeType[] = ['start', 'action', 'condition', 'end']

export type WorkflowCanvasFocusTarget = { type: 'node'; id: string } | { type: 'edge'; id: string }

function isWorkflowNodeType(value: string): value is WorkflowNodeType {
  return workflowNodeTypes.includes(value as WorkflowNodeType)
}

function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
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
  onNodeDrop: (type: WorkflowNodeType, position: XYPosition) => void
  focusTarget?: WorkflowCanvasFocusTarget | null
}

function WorkflowCanvasContent({
  nodes,
  edges,
  focusTarget,
  onNodePositionChange,
  onNodeSelectionChange,
  onEdgeSelectionChange,
  onConnect,
  onNodeDelete,
  onEdgeDelete,
  onNodeDrop,
}: WorkflowCanvasProps) {
  const { screenToFlowPosition, fitView } = useReactFlow()

  useEffect(() => {
    if (!focusTarget) return

    if (focusTarget.type === 'node') {
      void fitView({
        nodes: [{ id: focusTarget.id }],
        padding: 0.5,
        duration: 300,
        maxZoom: 1.5,
      })

      return
    }

    const edge = edges.find((item) => item.id === focusTarget.id)

    if (!edge) return

    void fitView({
      nodes: [{ id: edge.source }, { id: edge.target }],
      padding: 0.5,
      duration: 300,
      maxZoom: 1.5,
    })
  }, [edges, fitView, focusTarget])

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

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()

    const type = event.dataTransfer.getData(NODE_DRAG_TYPE)

    if (!isWorkflowNodeType(type)) {
      return
    }

    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })

    onNodeDrop(type, position)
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
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        isValidConnection={(connection) => isValidWorkflowConnection(connection, nodes, edges)}
        fitView
      />
    </div>
  )
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasContent {...props} />
    </ReactFlowProvider>
  )
}

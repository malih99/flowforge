import type { Connection } from '@xyflow/react'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'

import { toCanvasEdge } from '../canvas/adapters/to-canvas-edge'
import { toCanvasNode } from '../canvas/adapters/to-canvas-node'
import { WorkflowCanvas } from '../canvas/components/workflow-canvas'
import { createWorkflowNode } from '../factories/create-workflow-node'
import type { WorkflowNodeType } from '../factories/create-workflow-node'
import { NodePalette } from './node-palette'
import { Inspector } from './inspector'
import { WorkflowEditorStoreProvider } from '../store/workflow-editor-store-provider'
import { useWorkflowEditorStore } from '../store/use-workflow-editor-store'

import type { WorkflowNodeConfig } from '../store/types'

import './workflow-editor.css'

type WorkflowEditorProps = {
  initialWorkflow: Workflow
}

export function WorkflowEditor({ initialWorkflow }: WorkflowEditorProps) {
  return (
    <WorkflowEditorStoreProvider initialWorkflow={initialWorkflow}>
      <WorkflowEditorContent />
    </WorkflowEditorStoreProvider>
  )
}

function WorkflowEditorContent() {
  const workflow = useWorkflowEditorStore((state) => state.workflow)
  const selectedNodeId = useWorkflowEditorStore((state) => state.selectedNodeId)
  const selectedNode = workflow.nodes.find((node) => node.id === selectedNodeId) ?? null
  const selectedEdgeId = useWorkflowEditorStore((state) => state.selectedEdgeId)
  const updateWorkflowNodeConfig = useWorkflowEditorStore((state) => state.updateWorkflowNodeConfig)
  const updateWorkflowNodeLabel = useWorkflowEditorStore((state) => state.updateWorkflowNodeLabel)

  const addWorkflowNode = useWorkflowEditorStore((state) => state.addWorkflowNode)
  const addConnection = useWorkflowEditorStore((state) => state.connectWorkflowNodes)
  const moveWorkflowNode = useWorkflowEditorStore((state) => state.moveWorkflowNode)
  const removeWorkflowNode = useWorkflowEditorStore((state) => state.removeWorkflowNode)
  const disconnectWorkflowNodes = useWorkflowEditorStore((state) => state.disconnectWorkflowNodes)

  const selectNode = useWorkflowEditorStore((state) => state.selectNode)
  const selectEdge = useWorkflowEditorStore((state) => state.selectEdge)
  const clearSelection = useWorkflowEditorStore((state) => state.clearSelection)

  const hasStartNode = workflow.nodes.some((node) => node.type === 'start')

  function handleCreateNode(type: WorkflowNodeType, position: { x: number; y: number }) {
    if (type === 'start' && hasStartNode) {
      return
    }

    const nodeId = crypto.randomUUID()
    const node = createWorkflowNode(type, nodeId, position)

    addWorkflowNode(node)
    selectNode(nodeId)
  }

  function handleAddNode(type: WorkflowNodeType) {
    const nodeIndex = workflow.nodes.length - 2

    const position = {
      x: 250 + (Math.max(0, nodeIndex) % 2) * 220,
      y: 300 + Math.floor(Math.max(0, nodeIndex) / 2) * 160,
    }

    handleCreateNode(type, position)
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

    addConnection(edge)
  }

  function handleNodeDelete(nodeId: string) {
    removeWorkflowNode(nodeId)

    if (selectedNodeId === nodeId || selectedEdgeId !== null) {
      clearSelection()
    }
  }

  function handleEdgeDelete(edgeId: string) {
    disconnectWorkflowNodes(edgeId)

    if (selectedEdgeId === edgeId) {
      clearSelection()
    }
  }

  const nodes = workflow.nodes.map((node) => ({
    ...toCanvasNode(node),
    selected: node.id === selectedNodeId,
  }))

  const edges = workflow.edges.map((edge) => ({
    ...toCanvasEdge(edge),
    selected: edge.id === selectedEdgeId,
  }))

  function handleNodeConfigChange(nodeId: string, config: WorkflowNodeConfig) {
    updateWorkflowNodeConfig(nodeId, config)
  }

  function handleNodeLabelChange(nodeId: string, label: string) {
    updateWorkflowNodeLabel(nodeId, label)
  }

  return (
    <div className="workflow-editor">
      <NodePalette hasStartNode={hasStartNode} onAddNode={handleAddNode} />

      <WorkflowCanvas
        nodes={nodes}
        edges={edges}
        onNodeDrop={handleCreateNode}
        onNodePositionChange={moveWorkflowNode}
        onNodeSelectionChange={(nodeId, selected) => {
          if (selected) {
            selectNode(nodeId)
          } else if (selectedNodeId === nodeId) {
            selectNode(null)
          }
        }}
        onEdgeSelectionChange={(edgeId, selected) => {
          if (selected) {
            selectEdge(edgeId)
          } else if (selectedEdgeId === edgeId) {
            selectEdge(null)
          }
        }}
        onConnect={handleConnect}
        onNodeDelete={handleNodeDelete}
        onEdgeDelete={handleEdgeDelete}
      />
      <Inspector
        selectedNode={selectedNode}
        onConfigChange={handleNodeConfigChange}
        onLabelChange={handleNodeLabelChange}
      />
    </div>
  )
}

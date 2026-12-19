import type { Connection } from '@xyflow/react'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'

import { toCanvasEdge } from '../canvas/adapters/to-canvas-edge'
import { toCanvasNode } from '../canvas/adapters/to-canvas-node'
import { WorkflowCanvas } from '../canvas/components/workflow-canvas'
import { WorkflowEditorStoreProvider } from '../store/workflow-editor-store-provider'
import { useWorkflowEditorStore } from '../store/use-workflow-editor-store'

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
  const selectedEdgeId = useWorkflowEditorStore((state) => state.selectedEdgeId)

  const addConnection = useWorkflowEditorStore((state) => state.connectWorkflowNodes)
  const moveWorkflowNode = useWorkflowEditorStore((state) => state.moveWorkflowNode)
  const removeWorkflowNode = useWorkflowEditorStore((state) => state.removeWorkflowNode)
  const disconnectWorkflowNodes = useWorkflowEditorStore((state) => state.disconnectWorkflowNodes)

  const selectNode = useWorkflowEditorStore((state) => state.selectNode)
  const selectEdge = useWorkflowEditorStore((state) => state.selectEdge)
  const clearSelection = useWorkflowEditorStore((state) => state.clearSelection)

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

  return (
    <WorkflowCanvas
      nodes={nodes}
      edges={edges}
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
  )
}

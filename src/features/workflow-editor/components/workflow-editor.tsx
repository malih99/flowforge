import { useMemo, useState } from 'react'
import type { Connection } from '@xyflow/react'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'
import type { ValidationError } from '../../../domain/workflow/validation/validation-error'
import { validateWorkflow } from '../../../domain/workflow/validation/validate-workflow'

import { toCanvasEdge } from '../canvas/adapters/to-canvas-edge'
import { toCanvasNode } from '../canvas/adapters/to-canvas-node'
import { WorkflowCanvas } from '../canvas/components/workflow-canvas'
import type { WorkflowCanvasFocusTarget } from '../canvas/components/workflow-canvas'
import { createWorkflowNode } from '../factories/create-workflow-node'
import type { WorkflowNodeType } from '../factories/create-workflow-node'
import { useWorkflowEditorStore } from '../store/use-workflow-editor-store'
import { WorkflowEditorStoreProvider } from '../store/workflow-editor-store-provider'
import type { WorkflowNodeConfig } from '../store/types'

import { DiagnosticsPanel } from './diagnostics-panel'
import { Inspector } from './inspector'
import { NodePalette } from './node-palette'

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

  const validationResult = useMemo(() => validateWorkflow(workflow), [workflow])

  const [focusTarget, setFocusTarget] = useState<WorkflowCanvasFocusTarget | null>(null)

  const selectedNodeId = useWorkflowEditorStore((state) => state.selectedNodeId)
  const selectedEdgeId = useWorkflowEditorStore((state) => state.selectedEdgeId)

  const selectedNode = workflow.nodes.find((node) => node.id === selectedNodeId) ?? null

  const addWorkflowNode = useWorkflowEditorStore((state) => state.addWorkflowNode)
  const addConnection = useWorkflowEditorStore((state) => state.connectWorkflowNodes)
  const moveWorkflowNode = useWorkflowEditorStore((state) => state.moveWorkflowNode)
  const removeWorkflowNode = useWorkflowEditorStore((state) => state.removeWorkflowNode)
  const disconnectWorkflowNodes = useWorkflowEditorStore((state) => state.disconnectWorkflowNodes)

  const updateWorkflowNodeConfig = useWorkflowEditorStore((state) => state.updateWorkflowNodeConfig)
  const updateWorkflowNodeLabel = useWorkflowEditorStore((state) => state.updateWorkflowNodeLabel)

  const selectNode = useWorkflowEditorStore((state) => state.selectNode)
  const selectEdge = useWorkflowEditorStore((state) => state.selectEdge)
  const clearSelection = useWorkflowEditorStore((state) => state.clearSelection)

  const hasStartNode = workflow.nodes.some((node) => node.type === 'start')

  function handleIssueSelect(error: ValidationError) {
    if (error.nodeId) {
      selectNode(error.nodeId)

      setFocusTarget({
        type: 'node',
        id: error.nodeId,
      })

      return
    }

    if (error.edgeId) {
      selectEdge(error.edgeId)

      setFocusTarget({
        type: 'edge',
        id: error.edgeId,
      })
    }
  }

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

  function handleNodeConfigChange(nodeId: string, config: WorkflowNodeConfig) {
    updateWorkflowNodeConfig(nodeId, config)
  }

  function handleNodeLabelChange(nodeId: string, label: string) {
    updateWorkflowNodeLabel(nodeId, label)
  }

  const nodes = workflow.nodes.map((node) => {
    const nodeErrors = validationResult.errors.filter((error) => error.nodeId === node.id)

    return {
      ...toCanvasNode(node, nodeErrors),
      selected: node.id === selectedNodeId,
    }
  })

  const edges = workflow.edges.map((edge) => ({
    ...toCanvasEdge(edge),
    selected: edge.id === selectedEdgeId,
  }))

  return (
    <div className="workflow-editor">
      <NodePalette hasStartNode={hasStartNode} onAddNode={handleAddNode} />

      <div className="workflow-editor__main">
        <WorkflowCanvas
          nodes={nodes}
          edges={edges}
          focusTarget={focusTarget}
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

        <DiagnosticsPanel errors={validationResult.errors} onIssueSelect={handleIssueSelect} />
      </div>

      <Inspector
        selectedNode={selectedNode}
        onConfigChange={handleNodeConfigChange}
        onLabelChange={handleNodeLabelChange}
      />
    </div>
  )
}

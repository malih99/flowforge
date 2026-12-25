import './inspector.css'
import type { WorkflowNode } from '../../../domain/workflow/models/workflow-node'
import type { WorkflowNodeConfig } from '../store/types'
import { StartConfigForm } from './forms/start-config-form'
import { ActionConfigForm } from './forms/action-config-form'
import { ConditionConfigForm } from './forms/condition-config-form'

type InspectorProps = {
  selectedNode: WorkflowNode | null
  onConfigChange: (nodeId: string, config: WorkflowNodeConfig) => void
}

export function Inspector({ selectedNode, onConfigChange }: InspectorProps) {
  if (!selectedNode) {
    return (
      <aside className="inspector">
        <h2 className="inspector__title">Inspector</h2>
        <p className="inspector__empty">Select a node to inspect its configuration.</p>
      </aside>
    )
  }

  return (
    <aside className="inspector">
      <h2 className="inspector__title">Inspector</h2>

      <div className="inspector__node-info">
        <span className="inspector__node-type">{selectedNode.type}</span>
        <h3 className="inspector__node-label">{selectedNode.label}</h3>
      </div>

      <div className="inspector__content">
        {selectedNode.type === 'start' && (
          <StartConfigForm
            key={selectedNode.id}
            initialValues={selectedNode.config.initialValues}
            onChange={(initialValues) => onConfigChange(selectedNode.id, { initialValues })}
          />
        )}

        {selectedNode.type === 'end' && <p>This node has no configuration.</p>}

        {selectedNode.type === 'action' && (
          <ActionConfigForm
            key={selectedNode.id}
            config={selectedNode.config}
            onChange={(config) => onConfigChange(selectedNode.id, config)}
          />
        )}

        {selectedNode.type === 'condition' && (
          <ConditionConfigForm
            key={selectedNode.id}
            config={selectedNode.config}
            onChange={(config) => onConfigChange(selectedNode.id, config)}
          />
        )}
      </div>
    </aside>
  )
}

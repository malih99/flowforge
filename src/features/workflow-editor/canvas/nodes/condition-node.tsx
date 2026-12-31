import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'

import { NodeErrorIndicator } from './node-error-indicator'

import type { WorkflowCanvasNode } from '../types'

export function ConditionNodeView({ data, selected }: NodeProps<WorkflowCanvasNode>) {
  return (
    <div className={`workflow-node workflow-node--condition${selected ? ' is-selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="workflow-node__header">
        <span className="workflow-node__indicator" />
        <span className="workflow-node__type">CONDITION</span>
      </div>

      <div className="workflow-node__label">{data.node.label}</div>

      <NodeErrorIndicator errors={data.validationErrors} />

      <div className="workflow-node__outputs">
        <span>true</span>
        <span>false</span>
      </div>

      <Handle id="true" type="source" position={Position.Bottom} style={{ left: '25%' }} />
      <Handle id="false" type="source" position={Position.Bottom} style={{ left: '75%' }} />
    </div>
  )
}

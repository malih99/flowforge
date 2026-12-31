import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'

import { NodeErrorIndicator } from './node-error-indicator'

import type { WorkflowCanvasNode } from '../types'

export function ActionNodeView({ data, selected }: NodeProps<WorkflowCanvasNode>) {
  return (
    <div className={`workflow-node workflow-node--action${selected ? ' is-selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="workflow-node__header">
        <span className="workflow-node__indicator" />
        <span className="workflow-node__type">ACTION</span>
      </div>

      <div className="workflow-node__label">{data.node.label}</div>

      <NodeErrorIndicator errors={data.validationErrors} />

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

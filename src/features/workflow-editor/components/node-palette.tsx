import type { WorkflowNodeType } from '../factories/create-workflow-node'
import './node-palette.css'

type NodePaletteProps = {
  hasStartNode: boolean
  onAddNode: (type: WorkflowNodeType) => void
}

const nodeOptions: {
  type: WorkflowNodeType
  label: string
}[] = [
  { type: 'start', label: 'Start' },
  { type: 'action', label: 'Action' },
  { type: 'condition', label: 'Condition' },
  { type: 'end', label: 'End' },
]

export function NodePalette({ hasStartNode, onAddNode }: NodePaletteProps) {
  return (
    <aside className="node-palette" aria-label="Node Palette">
      <h2 className="node-palette__title">Node Palette</h2>

      <div className="node-palette__actions">
        {nodeOptions.map(({ type, label }) => {
          const isDisabled = type === 'start' && hasStartNode

          return (
            <button
              key={type}
              type="button"
              className={`node-palette__button node-palette__button--${type}`}
              onClick={() => onAddNode(type)}
              disabled={isDisabled}
              aria-label={`Add ${label} node`}
            >
              <span className="node-palette__indicator" aria-hidden="true" />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}

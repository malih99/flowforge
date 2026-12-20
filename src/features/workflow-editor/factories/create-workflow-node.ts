import type { NodePosition } from '../../../domain/workflow/models/node-position'
import type { WorkflowNode } from '../../../domain/workflow/models/workflow-node'

export type WorkflowNodeType = WorkflowNode['type']

export function createWorkflowNode(
  type: WorkflowNodeType,
  id: string,
  position: NodePosition,
): WorkflowNode {
  switch (type) {
    case 'start':
      return {
        id,
        type: 'start',
        label: 'Start',
        position,
        config: {
          initialValues: {},
        },
      }

    case 'action':
      return {
        id,
        type: 'action',
        label: 'New Action',
        position,
        config: {
          operation: 'set-variable',
          variableName: 'newVariable',
          value: '',
        },
      }

    case 'condition':
      return {
        id,
        type: 'condition',
        label: 'New Condition',
        position,
        config: {
          operator: 'equal',
          leftOperand: {
            kind: 'literal',
            value: '',
          },
          rightOperand: {
            kind: 'literal',
            value: '',
          },
        },
      }

    case 'end':
      return {
        id,
        type: 'end',
        label: 'End',
        position,
      }
  }
}

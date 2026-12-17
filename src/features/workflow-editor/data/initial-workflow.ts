import type { Workflow } from '../../../domain/workflow/models/workflow'

const now = new Date().toISOString()

export const initialWorkflow: Workflow = {
  id: 'workflow-1',
  name: 'Untitled workflow',
  description: '',
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 100, y: 180 },
      config: {
        initialValues: {},
      },
    },
    {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 450, y: 180 },
    },
  ],
  edges: [
    {
      id: 'edge-start-end',
      source: 'start-1',
      target: 'end-1',
    },
  ],
  createdAt: now,
  updatedAt: now,
}

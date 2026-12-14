import { describe, expect, it } from 'vitest'
import type { WorkflowNode } from '../../models/workflow-node'
import { validateNodeConfig } from '../validate-node-config'

function asWorkflowNode(value: unknown): WorkflowNode {
  return value as WorkflowNode
}

describe('validateNodeConfig', () => {
  describe('Start node', () => {
    it('should accept valid initial values', () => {
      const node: WorkflowNode = {
        id: 'start-1',
        type: 'start',
        label: 'Start',
        position: { x: 0, y: 0 },
        config: {
          initialValues: {
            name: 'FlowForge',
            count: 10,
            enabled: true,
          },
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should accept empty initial values', () => {
      const node: WorkflowNode = {
        id: 'start-1',
        type: 'start',
        label: 'Start',
        position: { x: 0, y: 0 },
        config: {
          initialValues: {},
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should reject invalid initial values', () => {
      const node = asWorkflowNode({
        id: 'start-1',
        type: 'start',
        label: 'Start',
        config: {
          initialValues: {
            count: Number.NaN,
          },
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'start-1',
        }),
      )
    })

    it('should reject invalid initialValues structure', () => {
      const node = asWorkflowNode({
        id: 'start-1',
        type: 'start',
        label: 'Start',
        config: {
          initialValues: null,
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'start-1',
        }),
      )
    })
  })

  describe('Action node', () => {
    it('should accept a valid Set Variable configuration', () => {
      const node: WorkflowNode = {
        id: 'action-1',
        type: 'action',
        label: 'Set Variable',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: 'total',
          value: 100,
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should reject an empty variable name', () => {
      const node: WorkflowNode = {
        id: 'action-1',
        type: 'action',
        label: 'Set Variable',
        position: { x: 0, y: 0 },
        config: {
          operation: 'set-variable',
          variableName: '   ',
          value: 100,
        },
      }

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'action-1',
        }),
      )
    })

    it('should accept a valid Increment Number configuration', () => {
      const node: WorkflowNode = {
        id: 'action-2',
        type: 'action',
        label: 'Increment Number',
        position: { x: 0, y: 0 },
        config: {
          operation: 'increment-number',
          variableName: 'counter',
          amount: 5,
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should reject a non-finite Increment Number amount', () => {
      const node: WorkflowNode = {
        id: 'action-2',
        type: 'action',
        label: 'Increment Number',
        position: { x: 0, y: 0 },
        config: {
          operation: 'increment-number',
          variableName: 'counter',
          amount: Number.POSITIVE_INFINITY,
        },
      }

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'action-2',
        }),
      )
    })

    it('should accept a valid Append Text configuration', () => {
      const node: WorkflowNode = {
        id: 'action-3',
        type: 'action',
        label: 'Append Text',
        position: { x: 0, y: 0 },
        config: {
          operation: 'append-text',
          variableName: 'message',
          text: 'Hello',
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should reject a non-string Append Text value', () => {
      const node = asWorkflowNode({
        id: 'action-3',
        type: 'action',
        label: 'Append Text',
        config: {
          operation: 'append-text',
          variableName: 'message',
          text: 123,
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'action-3',
        }),
      )
    })

    it('should reject an unsupported Action operation', () => {
      const node = asWorkflowNode({
        id: 'action-4',
        type: 'action',
        label: 'Unknown Action',
        config: {
          operation: 'unsupported-operation',
          variableName: 'value',
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'action-4',
        }),
      )
    })
  })

  describe('Condition node', () => {
    it('should accept a valid Condition configuration', () => {
      const node: WorkflowNode = {
        id: 'condition-1',
        type: 'condition',
        label: 'Condition',
        position: { x: 0, y: 0 },
        config: {
          operator: 'equal',
          leftOperand: {
            kind: 'literal',
            value: 10,
          },
          rightOperand: {
            kind: 'variable',
            variableName: 'total',
          },
        },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })

    it('should reject an unsupported Condition operator', () => {
      const node = asWorkflowNode({
        id: 'condition-1',
        type: 'condition',
        label: 'Condition',
        config: {
          operator: 'unsupported-operator',
          leftOperand: {
            kind: 'literal',
            value: 10,
          },
          rightOperand: {
            kind: 'literal',
            value: 20,
          },
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_NODE_CONFIG',
          nodeId: 'condition-1',
        }),
      )
    })

    it('should reject an invalid Condition operand', () => {
      const node = asWorkflowNode({
        id: 'condition-2',
        type: 'condition',
        label: 'Condition',
        config: {
          operator: 'equal',
          leftOperand: {
            kind: 'literal',
            value: Number.NaN,
          },
          rightOperand: {
            kind: 'literal',
            value: 10,
          },
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_CONDITION_OPERAND',
          nodeId: 'condition-2',
        }),
      )
    })

    it('should reject a variable operand with an empty name', () => {
      const node = asWorkflowNode({
        id: 'condition-3',
        type: 'condition',
        label: 'Condition',
        config: {
          operator: 'equal',
          leftOperand: {
            kind: 'variable',
            variableName: '   ',
          },
          rightOperand: {
            kind: 'literal',
            value: 10,
          },
        },
      })

      const errors = validateNodeConfig(node)

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: 'INVALID_CONDITION_OPERAND',
          nodeId: 'condition-3',
        }),
      )
    })
  })

  describe('End node', () => {
    it('should accept an End node without configuration', () => {
      const node: WorkflowNode = {
        id: 'end-1',
        type: 'end',
        label: 'End',
        position: { x: 0, y: 0 },
      }

      expect(validateNodeConfig(node)).toEqual([])
    })
  })
})

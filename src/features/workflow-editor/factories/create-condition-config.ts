import type { ConditionConfig } from '../../../domain/workflow/models/condition-config'

export function createConditionConfig(): ConditionConfig {
  return {
    operator: 'equal',
    leftOperand: {
      kind: 'literal',
      value: '',
    },
    rightOperand: {
      kind: 'literal',
      value: '',
    },
  }
}

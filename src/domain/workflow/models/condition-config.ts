import type { ConditionOperator } from '../types/condition-operator'
import type { ConditionOperand } from '../types/condition-operand'

export type ConditionConfig = {
  operator: ConditionOperator
  leftOperand: ConditionOperand
  rightOperand: ConditionOperand
}

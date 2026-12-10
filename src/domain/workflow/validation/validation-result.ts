import type { ValidationError } from './validation-error'

export type ValidationResult = {
  isValid: boolean
  errors: ValidationError[]
}

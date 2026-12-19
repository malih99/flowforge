import type { SimulationSlice, WorkflowEditorSlice } from '../types'

export const createSimulationSlice: WorkflowEditorSlice<SimulationSlice> = (set) => ({
  result: null,
  currentStepIndex: null,

  setResult: (result) => {
    set({
      result,
      currentStepIndex: null,
    })
  },

  setCurrentStepIndex: (index) => {
    set((state) => {
      if (state.result === null) {
        return state
      }

      const traceLength = state.result.trace.length

      if (index !== null && (!Number.isInteger(index) || index < 0 || index >= traceLength)) {
        return state
      }

      return {
        currentStepIndex: index,
      }
    })
  },

  resetSimulation: () => {
    set({
      result: null,
      currentStepIndex: null,
    })
  },
})

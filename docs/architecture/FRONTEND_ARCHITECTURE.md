# FlowForge — Frontend Architecture

## 1. Overview

This document defines the frontend architecture and technical decisions for FlowForge.

The architecture is designed to support a maintainable, testable, and extensible visual workflow engineering platform.

The initial implementation will be frontend-first and local-first, without backend dependencies.

## 2. Technology Stack

| Area              | Technology                      | Responsibility                    |
| ----------------- | ------------------------------- | --------------------------------- |
| UI Framework      | React 18                        | User interface                    |
| Language          | TypeScript                      | Type safety                       |
| Build Tool        | Vite                            | Development and production builds |
| Workflow Canvas   | React Flow 13 (`@xyflow/react`) | Visual workflow editing           |
| State Management  | Zustand 5                       | Editor and application state      |
| Styling           | CSS                             | Application styling               |
| Unit Testing      | Vitest                          | Domain and utility testing        |
| Component Testing | React Testing Library           | UI behavior testing               |
| Persistence       | Browser Local Storage           | Local workflow storage            |

All dependencies must remain compatible with React 18.

New dependencies should only be introduced when they have a clear architectural purpose.

## 3. Architectural Approach

FlowForge will use a feature-based architecture combined with separation of domain logic and presentation concerns.

The application will be organized into four conceptual layers:

### 3.1 Presentation Layer

Responsible for rendering the user interface and handling user interactions.

Responsibilities:

- Workflow canvas.
- Custom workflow nodes.
- Node inspector.
- Toolbar and editor controls.
- Validation and simulation panels.

Presentation components must not contain core workflow validation or execution logic.

### 3.2 Application Layer

Responsible for coordinating application use cases.

Responsibilities:

- Creating workflows.
- Updating workflow data.
- Managing editor operations.
- Coordinating validation.
- Starting and managing simulation sessions.
- Coordinating persistence operations.

The application layer coordinates domain logic and infrastructure through defined interfaces.

It must not depend on React components or React Flow rendering types.

### 3.3 Domain Layer

Contains the core workflow business logic.

Responsibilities:

- Workflow data models.
- Node and edge definitions.
- Workflow validation.
- Workflow execution simulation.
- Domain-level rules and constraints.

The domain layer must remain independent of React, React Flow, Zustand, and browser APIs.

Domain functions should be deterministic and independently testable wherever possible.

### 3.4 Infrastructure Layer

Responsible for external technical concerns.

Initial responsibilities:

- Local Storage access.
- Workflow serialization and deserialization.
- Persistence adapters.
- Stored-data validation and recovery.

Infrastructure implementations must not define domain business rules.

## 4. Project Structure

Initial proposed structure:

```text
src/
├── app/
│   ├── App.tsx
│   └── routes/
│
├── application/
│   └── workflow/
│       ├── createWorkflow.ts
│       ├── updateWorkflow.ts
│       ├── validateWorkflow.ts
│       └── runWorkflow.ts
│
├── domain/
│   └── workflow/
│       ├── models/
│       │   ├── workflow.types.ts
│       │   ├── node.types.ts
│       │   └── edge.types.ts
│       │
│       ├── validation/
│       │   ├── validateWorkflow.ts
│       │   └── validation.types.ts
│       │
│       └── simulation/
│           ├── simulateWorkflow.ts
│           └── simulation.types.ts
│
├── features/
│   ├── workflow-editor/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── store/
│   │   └── adapters/
│   │
│   ├── node-inspector/
│   │   └── components/
│   │
│   ├── validation/
│   │   └── components/
│   │
│   └── simulation/
│       ├── components/
│       └── store/
│
├── infrastructure/
│   └── persistence/
│       ├── workflowStorage.ts
│       └── workflowRepository.ts
│
├── shared/
│   ├── components/
│   ├── hooks/
│   └── utils/
│
├── test/
│   └── setup.ts
│
├── App.tsx
├── main.tsx
└── index.css
```

This structure may evolve as implementation progresses.

New abstractions should only be introduced when justified by actual requirements.

## 5. Workflow Domain Model

The domain model is the source of truth for workflow data.

It must not depend on React Flow's internal data structures.

### 5.1 Workflow

A workflow contains:

- Unique identifier.
- Name.
- Creation timestamp.
- Last update timestamp.
- Nodes.
- Edges.

### 5.2 Workflow Node

Each node contains:

- Unique identifier.
- Node type.
- Display label.
- Position.
- Type-specific configuration.

Supported node types:

- Start
- Action
- Condition
- End

Node configuration must use TypeScript discriminated unions to ensure type-safe configuration.

### 5.3 Workflow Edge

Each connection contains:

- Unique identifier.
- Source node identifier.
- Target node identifier.
- Optional conditional branch identifier.

Conditional branch values:

```ts
type ConditionBranch = 'true' | 'false'
```

The domain model must use the `branch` property rather than React Flow's `sourceHandle`.

The React Flow adapter is responsible for translating between domain branches and React Flow handles.

Validation must enforce the following rules:

- Conditional edges must originate from Condition nodes.
- Every outgoing Condition connection must identify either the `true` or `false` branch.
- A Condition node must have one valid connection for each branch.
- Non-conditional connections must not contain a conditional branch value.

## 6. React Flow Integration

React Flow is responsible for visual graph interaction.

The integration layer will translate between domain models and React Flow models.

Responsibilities:

- Convert domain nodes into React Flow nodes.
- Convert domain edges into React Flow edges.
- Translate canvas changes into domain operations.
- Handle node selection and positioning.
- Handle connection creation and deletion.

React Flow types must not leak into the domain layer.

The adapter must translate the domain `branch` property into the corresponding React Flow `sourceHandle` and perform the reverse conversion when processing connections.

Custom node components will be implemented for the four supported node types.

## 7. State Management

Zustand will manage application state that requires shared access.

State responsibilities will be separated conceptually.

### 7.1 Workflow State

Contains:

- Current workflow.
- Nodes.
- Edges.
- Workflow metadata.

### 7.2 Editor UI State

Contains:

- Selected node identifier.
- Active inspector panel.
- Canvas interaction state.
- Editor-specific UI preferences.

Transient UI state should not be persisted unless explicitly required.

### 7.3 Simulation State

Contains:

- Simulation status.
- Per-node execution statuses.
- Execution log.
- Execution outputs.
- Simulation errors.

The simulation engine itself remains a pure domain module.

Zustand manages the UI-facing simulation session state and must not become the owner of simulation business rules.

## 8. Workflow Validation

Validation will be implemented as independent domain logic.

The validator receives a workflow and returns structured validation results.

Initial validation rules:

- Exactly one Start node.
- At least one End node.
- Valid source and target node references.
- No duplicate connections.
- Valid node configuration.
- Valid True and False branches for Condition nodes.
- No cycles.
- No unreachable or disconnected nodes.

Validation results should include:

- Error code.
- Human-readable message.
- Severity.
- Related node or edge identifiers when applicable.

Validation must not depend on UI components.

## 9. Execution Simulation

The simulation engine will be implemented as independent TypeScript logic.

Its public interface should have an explicit input and output contract.

Illustrative signature:

```ts
simulateWorkflow(
  workflow: Workflow,
  input: WorkflowInput,
): SimulationResult
```

The final definitions of `WorkflowInput` and `SimulationResult` will be established during domain modeling.

Responsibilities:

- Validate workflow before execution.
- Determine execution order.
- Execute supported Action operations.
- Evaluate Condition expressions.
- Select the appropriate conditional branch.
- Track execution results.
- Collect output values.
- Generate execution logs.
- Handle runtime errors safely.

The simulator must not depend on React, Zustand, or React Flow.

For identical workflow data and input, the simulation must produce the same result.

The simulation engine must not perform real external API calls or modify browser storage.

Execution results will be consumed by the simulation feature and presented through the UI.

## 10. Persistence Strategy

Local Storage will be the initial persistence mechanism.

A persistence adapter will isolate browser storage access from the domain layer.

Responsibilities:

- Save workflows.
- Load workflows.
- Serialize workflow data.
- Deserialize stored data.
- Validate stored data.
- Handle corrupted or unsupported data safely.
- Handle browser storage errors.

Stored workflow data should include a schema version to support future migrations.

Runtime validation must be performed when reading data from Local Storage. TypeScript types alone cannot guarantee that stored data is valid.

The persistence implementation must safely handle:

- Missing stored data.
- Malformed JSON.
- Invalid workflow structures.
- Unsupported schema versions.
- Storage access failures.
- Storage quota errors.

Only persistent workflow data should be saved by default.

Transient editor state and active simulation sessions will not be persisted in the initial MVP.

## 11. Testing Strategy

Testing will be organized around application responsibilities.

### Domain Tests

- Workflow model behavior.
- Workflow validation.
- Connection rules.
- Condition evaluation.
- Action execution.
- Simulation results.
- Error handling.

### Feature Tests

- Node selection.
- Node configuration.
- Connection interactions.
- Editor state updates.
- Simulation UI behavior.

### Persistence Tests

- Saving workflows.
- Restoring workflows.
- Invalid stored data.
- Unsupported schema versions.
- Storage access errors.

The domain layer should receive the strongest unit-test coverage because it contains the core product logic.

## 12. Architectural Constraints

The following rules must be maintained:

1. Domain logic must not depend on React.
2. Domain models must not depend on React Flow types.
3. UI components must not implement workflow execution logic.
4. Persistence access must be isolated behind an adapter.
5. State management must not become the owner of domain business rules.
6. Application use cases must coordinate domain operations without embedding domain rules in UI components.
7. React Flow-specific transformations must remain inside the integration adapter.
8. TypeScript strict mode must remain enabled.
9. New dependencies must have a clear architectural purpose.
10. Implementation must preserve React 18 compatibility.

## 13. Implementation Sequence

Development will proceed incrementally:

1. Define workflow domain types.
2. Implement core domain utilities and tests.
3. Define React Flow adapters.
4. Integrate React Flow.
5. Build the workflow editor.
6. Implement custom node components.
7. Implement node configuration.
8. Develop workflow validation.
9. Develop the simulation engine.
10. Integrate simulation UI.
11. Implement local persistence.
12. Complete integration testing and documentation.

Each stage should be delivered through small, reviewable changes.

## 14. Definition of Done

A feature is considered complete when:

- Expected behavior is implemented.
- Domain and UI responsibilities remain separated.
- TypeScript types are explicit and safe.
- Relevant automated tests pass.
- Formatting and linting pass.
- Type checking passes.
- Production build succeeds.
- Documentation is updated when necessary.
- The change is reviewed before merging.

---

**Current Status:** Frontend architecture defined — implementation not started.

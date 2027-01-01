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

All dependencies must remain compatible with React 18.

New dependencies should only be introduced when they have a clear architectural purpose.

## 3. Architectural Approach

FlowForge will use a feature-based architecture combined with separation of domain logic and presentation concerns.

The application will be organized into four conceptual layers:

### 3.1 Presentation Layer

Responsible for rendering the user interface and handling user interactions.

Responsibilities:

- Workflow canvas and custom node rendering.
- Node inspector and configuration forms.
- Node palette and editor toolbar.
- Diagnostics Panel and validation feedback.
- Node and edge selection and navigation.
- Visual representation of workflow state.

Presentation components must not contain core workflow validation or execution logic.

Validation results must be provided by the workflow domain and presented through UI components without duplicating domain validation rules.

### 3.2 Application Layer

Responsible for coordinating workflow-related application operations between the presentation and domain layers.

Responsibilities:

- Coordinating workflow creation and updates.
- Managing workflow editor operations.
- Coordinating workflow validation.
- Preparing domain operations for UI interactions.
- Coordinating simulation operations when integrated into the application.
- Coordinating persistence operations when implemented.

The application layer must keep workflow business rules inside the domain layer.

It must not depend on React components or React Flow rendering types.

### 3.3 Domain Layer

Contains the core workflow models, business rules, and operations.

Responsibilities:

- Workflow, node, and edge data models.
- Node configuration types and constraints.
- Immutable workflow operations.
- Workflow validation rules and structured validation results.
- Workflow execution simulation.
- Execution state and result definitions.
- Domain-level error handling.

The domain layer is the source of truth for workflow data and business rules.

It must remain independent of React, React Flow, Zustand, and browser APIs.

Domain operations should be deterministic and independently testable wherever possible.

Validation and simulation logic must remain independent of presentation and state management concerns.

### 3.4 Infrastructure Layer

Responsible for handling technical concerns that interact with external browser capabilities or storage mechanisms.

Planned responsibilities:

- Browser Local Storage access.
- Workflow serialization and deserialization.
- Persistence adapters and repository implementations.
- Runtime validation of stored workflow data.
- Handling storage failures and corrupted data.

Infrastructure implementations must not define workflow business rules.

Browser-specific APIs must remain isolated from the domain layer.

The persistence infrastructure will be integrated when local workflow persistence is implemented.

## 4. Project Structure

The current project structure follows a feature-based organization with a clearly separated workflow domain.

The domain layer contains framework-independent workflow models, operations, graph utilities, validation, and execution logic.

The workflow editor feature contains the visual editor, React Flow integration, state management, node configuration, and validation diagnostics UI.

Current source structure:

text
src/
├── domain/
│ └── workflow/
│ ├── execution/
│ │ ├── types/
│ │ └── **tests**/
│ ├── graph/
│ │ └── **tests**/
│ ├── models/
│ │ └── **tests**/
│ ├── operations/
│ │ └── **tests**/
│ ├── types/
│ └── validation/
│ └── **tests**/
│
├── features/
│ └── workflow-editor/
│ ├── canvas/
│ │ ├── adapters/
│ │ │ └── **tests**/
│ │ ├── components/
│ │ │ └── **tests**/
│ │ ├── nodes/
│ │ │ └── **tests**/
│ │ └── types.ts
│ ├── components/
│ │ ├── forms/
│ │ │ └── **tests**/
│ │ └── **tests**/
│ ├── data/
│ ├── factories/
│ │ └── **tests**/
│ └── store/
│ ├── slices/
│ └── **tests**/
│
├── test/
│ └── setup.ts
│
├── App.tsx
├── App.css
├── index.css
└── main.tsx

## 5. Workflow Domain Model

The domain model is the source of truth for workflow data.

It must not depend on React Flow's internal data structures.

### 5.1 Workflow

A workflow contains:

- `id`: Unique workflow identifier.
- `name`: Workflow name.
- `description`: Workflow description.
- `nodes`: Collection of workflow nodes.
- `edges`: Collection of workflow connections.
- `createdAt`: Workflow creation timestamp.
- `updatedAt`: Last workflow update timestamp.

The workflow model represents the complete workflow structure and metadata.

Nodes and edges are represented using domain-specific types and must remain independent of React Flow data structures.

### 5.2 Workflow Node

A workflow node represents an individual step in a workflow.

The `WorkflowNode` type is a discriminated union of four node types:

- `StartNode`: Defines the initial values available when workflow execution begins.
- `ActionNode`: Represents an operation that modifies a workflow variable.
- `ConditionNode`: Evaluates a condition using two operands and a supported operator.
- `EndNode`: Represents the termination point of a workflow path.

Each node contains:

- `id`: Unique node identifier.
- `type`: Node type discriminator.
- `label`: Display name of the node.
- `position`: Node position represented by `x` and `y` coordinates.

Node-specific configuration is defined by each node type.

The `EndNode` does not contain a configuration object.

The domain node model must remain independent of React Flow node types.

### 5.3 Workflow Edge

A workflow edge represents a directed connection between two workflow nodes.

Each edge contains:

- `id`: Unique edge identifier.
- `source`: ID of the source node.
- `target`: ID of the target node.
- `branch` (optional): Condition branch associated with the connection.

The `branch` property is used to distinguish condition outcomes, such as `true` and `false`, when connecting condition nodes.

Edges define the directed graph structure of a workflow and must reference existing workflow nodes.

### 5.4 Node Configuration

Workflow nodes support different configuration structures based on their types.

- **Start Node:** Contains `initialValues`, a record of workflow variables and their initial values.
- **Action Node:** Uses a discriminated union of supported operations:
  - `set-variable`: Assigns a value to a workflow variable.
  - `increment-number`: Increases a numeric variable by a specified amount.
  - `append-text`: Appends text to an existing variable.
- **Condition Node:** Contains `operator`, `leftOperand`, and `rightOperand` to define a condition.
- **End Node:** Does not have a configuration object.

Action and condition configurations use domain-specific types to represent supported operations and operands.

Configuration types must remain independent of UI form implementations.

### 5.5 Workflow Values and Condition Operands

Workflow values represent the data that can be stored and manipulated during workflow execution.

The `WorkflowValue` type defines the supported value types.

Condition operands can represent either:

- A literal value.
- A reference to a workflow variable.

The condition evaluator resolves operands before evaluating the configured condition.

This model allows conditions to compare fixed values or values stored in the workflow execution context.

Value and operand definitions belong to the domain layer and must remain independent of UI components.

## 6. React Flow Integration

React Flow is responsible for visual graph interaction and workflow canvas rendering.

The integration layer uses adapters to translate between domain workflow models and React Flow representations.

Responsibilities:

- Convert domain nodes into React Flow nodes.
- Convert domain edges into React Flow edges.
- Convert React Flow connections into domain workflow edges.
- Translate the domain `branch` property into the corresponding React Flow `sourceHandle`.
- Convert React Flow edge connections back into domain edge representations.
- Handle node selection and positioning.
- Render custom node components for the four supported node types.
- Display node-specific validation errors through custom node components.

### Canvas Adapters

Canvas adapters isolate React Flow-specific data structures from the domain layer.

- `toCanvasNode`: Converts a domain workflow node into a React Flow node.
- `toCanvasEdge`: Converts a domain workflow edge into a React Flow edge.
- `toDomainNode`: Converts a React Flow node into a domain workflow node.
- `toDomainEdge`: Converts a React Flow edge into a domain workflow edge.

Node adapters also receive validation errors for presentation purposes without changing the domain node model.

React Flow types must not leak into the domain layer.

### Custom Nodes

Custom node components are implemented for the four supported node types:

- Start Node
- Action Node
- Condition Node
- End Node

Custom nodes are responsible for rendering node-specific information and visual validation feedback. They must not implement workflow business rules or duplicate domain validation logic.

## 7. State Management

Zustand will manage application state that requires shared access.

State responsibilities will be separated conceptually.

### 7.1 Workflow State

The Workflow Slice manages the current workflow and coordinates workflow modification operations.

State:

- `workflow`: Current workflow, including its metadata, nodes, and edges.

Actions:

- `addWorkflowNode`: Adds a node to the workflow.
- `removeWorkflowNode`: Removes a node from the workflow.
- `moveWorkflowNode`: Updates a node's position.
- `connectWorkflowNodes`: Creates a connection between workflow nodes.
- `disconnectWorkflowNodes`: Removes a workflow connection.
- `updateWorkflowNodeConfig`: Updates a node's configuration.
- `updateWorkflowNodeLabel`: Updates a node's label.

Workflow modifications are delegated to domain operations.

The slice updates the workflow's `updatedAt` timestamp when a modification is applied.

Workflow business rules must remain inside the domain layer.

### 7.2 Editor UI State

The Editor Slice manages workflow editor selection state.

State:

- `selectedNodeId`: ID of the currently selected node, or `null`.
- `selectedEdgeId`: ID of the currently selected edge, or `null`.

Actions:

- `selectNode`: Selects a node and clears the selected edge.
- `selectEdge`: Selects an edge and clears the selected node.
- `clearSelection`: Clears both node and edge selections.

Node and edge selection are mutually exclusive.

This slice only manages editor selection state and does not modify workflow data.

### 7.3 Simulation State

The Simulation Slice manages the UI-facing simulation result and trace navigation state.

State:

- `result`: Simulation result, or `null` when no result is available.
- `currentStepIndex`: Index of the currently selected execution trace step, or `null`.

Actions:

- `setResult`: Stores a simulation result and resets the current trace step.
- `setCurrentStepIndex`: Updates the current trace step when a valid index is provided.
- `resetSimulation`: Clears the simulation result and current trace step.

The current step index must reference a valid entry in the execution trace.

The slice does not execute workflows or implement simulation business rules.

The simulation engine remains independent domain logic, while Zustand manages the state required by the editor to access and navigate simulation results.

## 8. Workflow Validation

Workflow validation is implemented as independent domain logic.

The `validateWorkflow` function receives a workflow and returns a structured `ValidationResult`.

### Validation Rules

The validator checks the following rules:

- Exactly one Start node must exist.
- At least one End node must exist.
- Node IDs must be unique.
- Edge IDs must be unique.
- Edge source and target references must point to existing nodes.
- Self-connections are not allowed.
- Duplicate connections are not allowed.
- Only Condition nodes can define outgoing branches.
- Start and Action nodes must have exactly one valid outgoing edge.
- End nodes must not have outgoing edges.
- Every Condition node must have exactly one True branch and one False branch.
- Workflow cycles are not allowed.
- Every node must be reachable from the Start node.
- Node configurations must be valid according to their node types.

### Node Configuration Validation

Node configuration validation includes:

- Start node initial values must contain valid variable names and supported workflow values.
- Action nodes must use a supported operation and valid operation-specific values.
- Condition nodes must use a supported operator and valid operands.
- End nodes do not require configuration.

### Validation Result

The `ValidationResult` type contains:

- `isValid`: Indicates whether the workflow passes validation.
- `errors`: Collection of validation errors.

Each `ValidationError` contains:

- `code`: A specific validation error code.
- `message`: A human-readable error message.
- `nodeId` (optional): ID of the related node.
- `edgeId` (optional): ID of the related edge.

Validation results do not include a severity field in the current implementation.

Validation must remain independent of UI components and state management.

The editor consumes validation results to display node-level errors and workflow diagnostics without duplicating domain validation rules.

## 9. Workflow Execution & Simulation

Workflow execution is implemented as independent domain logic.

The `executeWorkflow` function receives a workflow and returns an `ExecutionResult`.

Execution is performed sequentially, starting from the Start node and following the workflow's directed connections.

### Execution Flow

The execution engine follows these steps:

1. Validates the workflow using `validateWorkflow`.
2. Initializes every workflow node status as `pending`.
3. Returns an `invalid` result without starting execution if validation fails.
4. Initializes the execution context, logs, and trace.
5. Builds internal lookups for workflow nodes and outgoing connections.
6. Starts execution from the Start node.
7. Processes the current node according to its type.
8. Resolves the next connection and node.
9. Records the node execution status, log entry, and trace step.
10. Marks nodes belonging exclusively to unselected condition branches as `skipped`.
11. Continues until an End node is reached or an execution error occurs.

Execution follows the workflow's directed connections rather than the order of nodes in the workflow array.

### Node Execution

#### Start Node

- Initializes the execution context using the node's `initialValues`.
- Proceeds to its outgoing connection.

#### Action Node

Executes one of the supported operations:

- `set-variable`: Assigns a value to a variable, creating it if necessary or replacing its existing value.
- `increment-number`: Increases an existing numeric variable by a specified amount.
- `append-text`: Appends text to an existing string variable.

The `increment-number` operation requires an existing numeric variable.

The `append-text` operation requires an existing string variable.

Action execution returns an error when a required variable is undefined, has an invalid type, or an operation produces a non-finite numeric result.

#### Condition Node

Evaluates the configured condition and selects either the `true` or `false` outgoing branch.

Supported operators:

- `equal`: Compares resolved values using strict equality (`===`).
- `greater-than`: Compares two numeric values.
- `contains`: Checks whether the left string contains the right string.

Condition operands can be literal values or references to workflow variables.

An undefined variable or incompatible operand types produce an execution error.

Nodes belonging exclusively to the unselected branch are marked as `skipped`.

#### End Node

Marks the End node as successfully executed and terminates workflow execution.

### Execution Context

The execution context is represented by a collection of workflow variables:

`Record<string, WorkflowValue>`

The context is initialized from the Start node's initial values and updated by Action nodes.

The execution engine maintains the context during the workflow execution and records snapshots in trace steps.

### Execution Results

The `ExecutionResult` type is a discriminated union representing three possible outcomes:

- `invalid`: Workflow validation failed before execution.
- `success`: Workflow execution completed by reaching an End node.
- `failed`: Workflow execution stopped because of an execution error.

All execution results contain:

- `variables`: Final execution context.
- `nodeStatuses`: Execution status of workflow nodes.
- `logs`: Ordered execution log entries.
- `trace`: Collection of execution trace steps.

The `validationErrors` property depends on the result status:

- `invalid`: Contains the workflow validation errors.
- `success` and `failed`: Contains an empty array.

A `failed` result also contains an `error` describing the execution failure.

The result status determines which additional properties are available.

### Execution Status

Each workflow node can have one of the following execution statuses:

- `pending`: Node has not been processed.
- `success`: Node executed successfully.
- `skipped`: Node was not executed because it belongs to an unselected condition branch or execution stopped before reaching it.
- `failed`: Node execution failed.

### Execution Logs

Each `ExecutionLogEntry` contains:

- `sequence`: Sequential log entry number.
- `nodeId`: ID of the related workflow node.
- `event`: Execution event (`started`, `succeeded`, `failed`, or `skipped`).
- `message`: Human-readable event description.

Logs preserve the order of execution events.

### Execution Trace

Each `TraceStep` records an executed node and contains:

- `nodeId`: ID of the executed node.
- `index`: Zero-based trace position.
- `status`: Execution status of the trace step (`success` or `failed`).
- `contextBefore`: Execution context before the node was processed.
- `contextAfter`: Execution context after the node was processed.
- `branchTaken` (optional): Selected condition branch.
- `error` (optional): Execution error associated with a failed step.

Trace steps provide the information required to inspect workflow execution and variable changes.

### Execution Errors

Execution errors contain:

- `code`: Specific execution error code.
- `message`: Human-readable error description.
- `nodeId`: ID of the node associated with the error.

Supported error codes:

- `UNDEFINED_VARIABLE`: A required workflow variable does not exist.
- `INVALID_VARIABLE_TYPE`: A variable has an incompatible type for the requested Action operation.
- `INVALID_OPERAND_TYPE`: A Condition operand has an incompatible type for the configured operator.
- `INVALID_OPERATION_RESULT`: An Action operation produces a non-finite numeric result.
- `INVALID_EXECUTION_PATH`: A valid next connection or target node cannot be resolved.
- `MAX_STEPS_EXCEEDED`: Workflow execution exceeds the maximum allowed number of steps.

Execution errors stop the current workflow execution.

The failed node is marked as `failed`, a failed trace step and log entry are recorded, and remaining pending nodes are marked as `skipped`.

### Execution Safety

The execution engine enforces a maximum step limit equal to the number of workflow nodes.

The step limit prevents execution from continuing indefinitely.

Workflow validation rejects cycles before execution begins.

If the execution step limit is exceeded:

- Execution stops.
- A `MAX_STEPS_EXCEEDED` error is produced.
- Remaining pending nodes are marked as `skipped`.

When an execution error occurs:

- The current node is marked as `failed`.
- A failed trace step and log entry are recorded.
- Remaining pending nodes are marked as `skipped`.
- A `failed` execution result is returned.

The execution engine remains independent of React components, React Flow, and Zustand.

The editor can consume execution results to present simulation status, logs, and trace information without implementing execution business rules.

## 10. Testing Strategy

FlowForge uses Vitest and React Testing Library to verify domain logic, application state, UI behavior, and integration between different layers.

The testing strategy focuses on correctness, predictable behavior, and maintaining clear boundaries between the domain and presentation layers.

### Testing Tools

The project uses the following testing tools:

- **Vitest:** Test runner and assertion framework.
- **React Testing Library:** Rendering React components and testing user-facing behavior.
- **fireEvent:** Simulating DOM events and user interactions.
- **jest-dom:** Additional DOM assertions.
- **jsdom:** Browser-like test environment.
- **V8 Coverage:** Code coverage collection and reporting.

### Test Organization

Tests are primarily colocated with their corresponding modules using `__tests__` directories.

Application-level tests are located alongside the application source files.

The current test suite contains 49 test files covering the following areas:

#### Domain Tests

- Workflow models and configuration types.
- Immutable workflow operations.
- Graph utilities and traversal algorithms.
- Workflow and node configuration validation.
- Condition evaluation and operand resolution.
- Action node execution.
- Complete workflow execution.

#### Canvas and Adapter Tests

- Domain-to-React Flow node conversion.
- Domain-to-React Flow edge conversion.
- React Flow-to-domain conversion.
- Adapter round-trip consistency.
- Workflow canvas behavior.
- Custom node rendering.

#### Component and Form Tests

- Workflow editor behavior.
- Node palette interactions.
- Node configuration forms.
- Condition operand fields.
- Diagnostics panel behavior.

#### State Management Tests

- Workflow Slice operations.
- Editor selection state.
- Simulation state management.
- Combined workflow editor store behavior.

#### Factory Tests

- Workflow node creation.
- Action configuration creation.
- Condition configuration creation.

### Test Environment

Vitest runs tests in the `jsdom` environment.

The shared test setup:

- Loads jest-dom matchers.
- Performs React Testing Library cleanup after each test.
- Configures mock clearing and restoration through Vitest settings.

### Coverage

The project uses the V8 coverage provider.

Coverage reports are generated in:

- Text format.
- HTML format.

Coverage collection includes TypeScript and TSX source files while excluding generated output, declaration files, CSS, test setup files, and the application entry point.

### Available Test Commands

| Command                 | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| `npm run test`          | Runs the test suite once.                          |
| `npm run test:watch`    | Runs tests in watch mode.                          |
| `npm run test:coverage` | Runs tests and generates coverage reports.         |
| `npm run lint`          | Checks code quality with ESLint.                   |
| `npm run format:check`  | Checks formatting with Prettier.                   |
| `npm run typecheck`     | Runs TypeScript type checking.                     |
| `npm run build`         | Type-checks and builds the production application. |
| `npm run check`         | Runs the complete project quality check.           |

### Quality Gate

The `npm run check` command runs the following checks in sequence:

1. Prettier formatting validation.
2. ESLint.
3. TypeScript type checking.
4. Vitest test suite.
5. Production build.

All checks must pass before considering an implementation complete.

### Testing Principles

- Domain logic must be testable independently of UI components.
- Tests should verify observable behavior rather than implementation details.
- Workflow operations must be tested for correctness and immutability.
- Validation and execution behavior must be covered by domain tests.
- Canvas adapters must preserve domain data when converting between representations.
- UI tests should focus on user interactions and rendered behavior.
- State management tests must verify state transitions and action behavior.

## 11. Performance Considerations

FlowForge aims to maintain responsive workflow editing and predictable application behavior as workflow complexity grows.

Performance optimizations should preserve the separation between domain logic, state management, and presentation.

### Current Optimizations

The current implementation includes the following optimizations:

#### Memoized Workflow Validation

The Workflow Editor uses React's `useMemo` to memoize the result of `validateWorkflow`.

Validation is recalculated when the workflow reference changes rather than on every render.

#### Selector-Based State Subscriptions

The Zustand store hook uses selectors to subscribe to specific state values.

Components can access only the state they need instead of subscribing to the entire store.

#### Stable Node Type Definitions

React Flow node type definitions are declared outside component rendering.

This prevents the node type mapping object from being recreated on every render.

### React Flow Integration

React Flow handles canvas rendering and graph interactions.

The canvas integration keeps domain workflow models separate from React Flow representations through dedicated adapters.

Connection checks are performed before accepting new visual connections.

Core workflow validation remains the responsibility of the domain layer.

### Current Limitations

The current implementation does not include:

- Node or edge virtualization.
- Explicit limits on workflow node or edge counts.
- Dedicated performance optimizations for very large workflows.
- Custom memoization strategies for node components.
- Custom Zustand equality functions or shallow selectors.

These capabilities should not be assumed to exist until they are implemented and verified.

### Future Optimization Strategy

Performance improvements should be guided by profiling and measurable bottlenecks.

Potential future improvements include:

- Profiling canvas rendering with large workflows.
- Reducing unnecessary node and edge re-renders.
- Introducing memoization where profiling demonstrates a benefit.
- Evaluating virtualization or alternative rendering strategies for large graphs.
- Optimizing expensive graph operations and validation when necessary.
- Improving state selection and subscription behavior where required.

### Performance Principles

- Avoid premature optimization.
- Avoid unnecessary recalculations and component re-renders.
- Keep React Flow-specific optimizations outside the domain layer.
- Prefer measurable improvements over unnecessary abstractions.
- Preserve correctness and maintainability while optimizing rendering and state updates.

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
10. React and React DOM must remain compatible with the React 18 version range defined in `package.json`.

## 13. Implementation Sequence

FlowForge is developed incrementally, with each stage building on the previous implementation.

### Completed Stages

1. Define workflow domain models and types.
2. Implement immutable workflow operations and graph utilities.
3. Implement workflow validation and automated tests.
4. Implement the workflow execution engine and execution tracing.
5. Integrate React Flow through dedicated canvas adapters.
6. Implement custom workflow nodes and editor state management.
7. Implement node configuration and inspector functionality.
8. Implement workflow diagnostics and validation feedback.

### Planned Stages

9. Integrate workflow execution with the editor.
10. Implement simulation controls and trace navigation UI.
11. Implement local workflow persistence.
12. Expand integration testing and documentation as the product evolves.

Each stage should be delivered through small, reviewable changes.

The implementation sequence may evolve as new requirements emerge, while preserving the architectural boundaries defined in this document.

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
- The change is reviewed for correctness and consistency with the existing architecture.

---

**Current Status:** Frontend architecture implemented incrementally. The workflow domain, validation engine, local simulation engine, React Flow integration, editor state management, node configuration, and validation diagnostics UI have been implemented. Execution controls, simulation UI, and local persistence remain pending.

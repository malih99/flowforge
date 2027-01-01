# FlowForge

**Design. Validate. Execute. Debug.**

FlowForge is an open-source, developer-focused visual workflow engineering platform for designing, validating, and executing node-based workflows.

It brings workflow development and software engineering practices together, with an emphasis on predictable execution, structural validation, and maintainable domain logic.

## Workflow Editor

<p align="center">
  <img
    src="docs/assets/flowforge-workflow-editor.png"
    alt="FlowForge Workflow Editor"
    width="100%"
  />
</p>

## Why FlowForge?

As workflows grow more complex, understanding their structure, validating their configuration, and reasoning about their execution becomes increasingly difficult.

FlowForge aims to make these processes more structured and transparent by combining visual workflow development with engineering principles.

Rather than focusing only on building workflows, FlowForge is designed around the entire workflow engineering process.

## Project Status

FlowForge is under active development.

The project has completed **Phase 8 — Diagnostics & Validation UI**.

The core workflow domain, validation engine, local execution engine, graph operations, React Flow integration, editor state management, custom node renderers, node creation interactions, interactive node configuration forms, and visual validation diagnostics are implemented.

The editor now provides a Diagnostics Panel for inspecting workflow validation issues, visual error indicators on affected nodes, and navigation to related nodes and edges directly from diagnostic issues.

The next development phase focuses on **Execution Controls and Simulation UI**, bringing workflow execution and debugging capabilities into the visual editor.

## Current Features

### Workflow Domain and Validation

- **Workflow Domain Models:** Typed models for workflows, nodes, edges, actions, and conditions.
- **Workflow Validation:** Detect structural issues, including missing or multiple start nodes, missing end nodes, invalid or duplicate connections, cycles, unreachable nodes, and invalid node relationships.
- **Node Configuration Validation:** Validate action and condition configurations, including required values and conditional branches.
- **Validation Results:** Generate structured validation results containing error codes, messages, and references to related workflow nodes or edges.
- **Domain-Driven Validation:** Keep validation rules independent of the visual editor, with the workflow domain remaining the source of truth.

### Workflow Execution

- **Workflow Execution Engine:** Execute valid workflows locally without external services.
- **Action Execution:** Support Set Variable, Increment Number, and Append Text operations.
- **Conditional Branching:** Evaluate Equal, Greater Than, and Contains conditions with True/False branch selection.
- **Execution Statuses:** Track node execution states, including `pending`, `success`, `skipped`, and `failed`.
- **Execution Logs:** Generate structured logs for workflow execution.
- **Execution Trace:** Capture an ordered, node-by-node execution history, including execution status, variable contexts before and after each node, selected condition branches, and execution errors.
- **Error Handling:** Stop execution immediately when an execution error occurs.

### Graph Operations

- **Node Management:** Manage workflow nodes through reusable domain operations.
- **Edge Management:** Connect and disconnect workflow nodes.
- **Node Position Updates:** Update node positions through domain operations.
- **Connected Edge Cleanup:** Automatically remove associated edges when a node is deleted.
- **Immutable Updates:** Apply graph changes without mutating the original workflow.

### Visual Workflow Editor

- **React Flow Integration:** Render workflows through a controlled, interactive canvas.
- **Domain–Canvas Adapters:** Convert domain nodes and edges to and from React Flow representations.
- **Custom Node Renderers:** Display Start, Action, Condition, and End nodes with dedicated visual components.
- **Node Connections:** Connect workflow nodes through their supported handles.
- **Conditional Handles:** Represent True/False branches through dedicated connection handles.
- **Connection Validation:** Prevent unsupported connections at the canvas level while keeping domain validation authoritative.
- **Node Positioning:** Move nodes interactively within the canvas.
- **Selection Management:** Select nodes and edges within the editor.
- **Graph Deletion:** Remove nodes and edges through integrated domain operations.
- **Editor State Management:** Manage workflow, editor selection, and simulation state through Zustand stores.
- **Node Factory:** Create Start, Action, Condition, and End nodes with appropriate default configurations.
- **Node Palette:** Add workflow nodes through palette interactions.
- **Click-to-Add:** Create and select nodes by clicking their palette buttons.
- **Drag-and-Drop:** Create nodes by dragging them from the palette onto the canvas.
- **Duplicate Start Prevention:** Prevent adding another Start node when one already exists.

### Node Inspector and Configuration

- **Context-Aware Inspector:** Display configuration options based on the selected node type.
- **Start Configuration:** Configure workflow initial values through the inspector.
- **Action Configuration:** Configure Set Variable, Increment Number, and Append Text operations.
- **Condition Configuration:** Configure comparison operators and left/right operands.
- **Operand Types:** Support literal and variable-based operands for conditions.
- **Configuration Updates:** Apply node configuration changes through domain operations and editor state management.

### Diagnostics and Validation Feedback

- **Diagnostics Panel:** Display workflow validation issues with their error codes and descriptive messages.
- **Node Error Indicators:** Show visual indicators on nodes that contain validation errors.
- **Issue References:** Identify whether a validation issue is related to a node, edge, or the workflow.
- **Node Navigation:** Select and focus the related node directly from a diagnostic issue.
- **Edge Navigation:** Select the related edge and focus its connected nodes from the Diagnostics Panel.
- **Reactive Validation:** Recompute validation results when the workflow changes and keep diagnostic state synchronized with the current workflow.
- **Non-Persistent Diagnostics:** Derive validation results from the workflow rather than storing them as persistent workflow data.

### Development and Quality

- **Automated Testing:** Cover domain logic, validation, execution, graph operations, adapters, and editor interactions.
- **Adapter Round-Trip Testing:** Verify data consistency when converting between domain and canvas representations.
- **Automated Quality Checks:** Run formatting, linting, type checking, tests, and production builds through the project quality pipeline.

## Planned Features

- **Execution Controls:** Run, reset, and step through workflows directly from the visual editor.
- **Execution Debugging UI:** Inspect execution results, node statuses, logs, and variable values visually.
- **Local Persistence:** Save and restore workflows using browser storage.

## Architecture

FlowForge separates core workflow logic from visual editor implementation.

- **Domain Layer:** Defines workflow models, validation rules, execution semantics, and graph operations independently of the UI.
- **Presentation Layer:** Provides the workflow editor, interactive canvas, custom node renderers, node palette, inspector, and editor interactions.
- **State Management Layer:** Uses Zustand to manage workflow data, editor selection, and simulation state.
- **Adapter Layer:** Translates between domain models and React Flow representations.

The workflow domain remains the source of truth for workflow structure and behavior.

React Flow is responsible for visual representation and canvas interactions rather than core workflow business logic.

## Engineering Principles

FlowForge is being developed with an emphasis on:

- Separation of domain logic from presentation concerns.
- Strict TypeScript and explicit domain models.
- Predictable workflow validation and execution.
- Immutable domain operations.
- Explicit boundaries between domain and rendering models.
- Testable, maintainable, and reusable code.
- Incremental development with focused changes.
- Automated quality checks.

The core workflow logic is designed to remain independent of React and React Flow.

## Tech Stack

| Technology            | Version | Purpose                       |
| --------------------- | ------- | ----------------------------- |
| React                 | 18.3    | UI                            |
| TypeScript            | 6.0     | Type safety                   |
| React Flow            | 13.1    | Visual workflow canvas        |
| Zustand               | 5.1     | State management              |
| Vite                  | 8.4     | Development and build tooling |
| Vitest                | 5.1     | Automated testing             |
| React Testing Library | 16.3    | Component testing             |
| ESLint                | 10      | Code analysis                 |
| Prettier              | 3       | Code formatting               |

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/malih99/flowforge.git
cd flowforge
npm ci
```

### Start the development server

```bash
npm run dev
```

### Run tests

```bash
npm run test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Generate test coverage

```bash
npm run test:coverage
```

### Run all quality checks

```bash
npm run check
```

### Build for production

```bash
npm run build
```

## Project Scope

The initial focus is a local-first workflow engineering experience.

The current scope does not include:

- Backend services or database integration.
- Remote workflow execution.
- Third-party integrations.
- Authentication or collaboration.
- Cloud synchronization.
- Workflow scheduling or analytics.

## Contributing

Contributions, suggestions, and discussions are welcome.

If you find a bug or have an idea for improvement, feel free to open an issue.

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.

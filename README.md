# FlowForge

**Design. Validate. Execute. Debug.**

FlowForge is an open-source, developer-focused visual workflow engineering platform for designing, validating, and executing node-based workflows.

It brings workflow development and software engineering practices together, with an emphasis on predictable execution, structural validation, and maintainable domain logic.

## Why FlowForge?

As workflows grow more complex, understanding their structure, validating their configuration, and reasoning about their execution becomes increasingly difficult.

FlowForge aims to make these processes more structured and transparent by combining visual workflow development with engineering principles.

Rather than focusing only on building workflows, FlowForge is designed around the entire workflow engineering process.

## Current Features

FlowForge is under active development. The current implementation focuses on its core domain layer.

- **Workflow Domain Models:** Typed models for workflows, nodes, edges, actions, and conditions.
- **Workflow Validation:** Detect structural issues, including missing or multiple start nodes, missing end nodes, invalid or duplicate connections, cycles, unreachable nodes, and invalid node relationships.
- **Node Configuration Validation:** Validate action and condition configurations, including required values and conditional branches.
- **Workflow Execution Engine:** Execute valid workflows locally without external services.
- **Action Execution:** Support Set Variable, Increment Number, and Append Text operations.
- **Conditional Branching:** Evaluate Equal, Greater Than, and Contains conditions with True/False branch selection.
- **Execution Statuses:** Track node execution states, including `pending`, `success`, `skipped`, and `failed`.
- **Execution Logs:** Generate structured logs for workflow execution.
- **Execution Trace:** Capture an ordered, node-by-node execution history, including execution status, variable contexts before and after each node, selected condition branches, and execution errors.
- **Error Handling:** Stop execution immediately when an execution error occurs.
- **Automated Quality Checks:** Run formatting, linting, type checking, tests, and production builds through the project quality pipeline.

> The workflow validation and execution engines, including structured execution logs and traces, currently operate at the domain level. A visual editor and interactive execution debugging interface are still planned.

## Planned Features

- **Visual Workflow Editor:** Create, connect, move, select, and manage workflow nodes through an interactive canvas.
- **Node Configuration UI:** Configure actions, conditions, and workflow inputs through the editor.
- **Execution Debugging UI:** Inspect execution results, node statuses, logs, and variable values visually.
- **Local Persistence:** Save and restore workflows using browser storage.

## Engineering Principles

FlowForge is being developed with an emphasis on:

- Separation of domain logic from presentation concerns.
- Strict TypeScript and explicit domain models.
- Predictable workflow validation and execution.
- Testable, maintainable, and reusable code.
- Incremental development with focused changes.
- Automated quality checks.

The core workflow logic is designed to remain independent of React and the visual editor.

## Tech Stack

| Technology            | Purpose                       |
| --------------------- | ----------------------------- |
| React 18              | UI                            |
| TypeScript            | Type safety                   |
| Vite                  | Development and build tooling |
| Vitest                | Testing                       |
| React Testing Library | Component testing             |
| ESLint                | Code analysis                 |
| Prettier              | Code formatting               |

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

### Run all quality checks

```bash
npm run check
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

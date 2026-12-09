# FlowForge

**A developer-focused visual workflow engineering platform.**

FlowForge is an open-source project focused on designing, validating, testing, and debugging complex workflows through a visual and developer-friendly interface.

The goal is to make workflow development more structured, observable, and reliable.

## Project Vision

FlowForge aims to bring together visual workflow design and engineering practices in one platform.

Planned capabilities include:

- **Visual Workflow Design:** Build workflows using interconnected nodes and edges.
- **Workflow Validation:** Detect configuration issues and invalid connections.
- **Scenario Testing:** Test workflow behavior using configurable scenarios.
- **Execution Simulation:** Explore workflow execution without relying on external services.
- **Observability:** Inspect execution results, events, and data flow.
- **Versioning:** Track and manage workflow changes.

## Tech Stack

The initial project foundation includes:

- React 18
- TypeScript
- Vite
- ESLint
- Prettier
- Vitest
- React Testing Library

## Development Status

FlowForge is currently in its initial development stage.

The project is being built incrementally, with an emphasis on maintainable architecture, type safety, testing, and developer experience.

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/malih99/flowforge.git
cd flowforge
npm install
```

### Run the development server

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

## Project Quality

The project uses automated checks to maintain code quality:

- ESLint for code analysis
- Prettier for consistent formatting
- TypeScript strict type checking
- Vitest and React Testing Library for testing
- Vite production build verification

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.

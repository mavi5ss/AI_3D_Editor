# AI 3D Editor — Project Instructions

## 1. Project Overview

Build a web-based AI-powered 3D model local editing system.

Users can upload existing GLB/GLTF models, select individual mesh components, and use natural language instructions to modify materials and geometry.

## 2. Core Technology Stack

Frontend:
- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- Zustand

Backend:
- Node.js
- Express
- DeepSeek API
- Zod

Optional Geometry Engine:
- Forma / Sculta, subject to compatibility and licensing verification.

## 3. Core Requirements

The system must support:

1. GLB/GLTF model upload.
2. Interactive 3D viewport.
3. Model hierarchy inspection.
4. Individual mesh selection and highlighting.
5. AI-powered material editing.
6. AI-powered geometry editing.
7. Undo and redo.
8. GLB export.

## 4. AI Architecture

DeepSeek is responsible for interpreting natural language instructions and generating structured JSON commands.

Never execute arbitrary code returned by AI.

All AI commands must:
- Follow predefined operation schemas.
- Pass Zod validation.
- Reference valid mesh IDs.
- Pass parameter range checks.

The frontend executes validated editing commands through dedicated editing modules.

## 5. Geometry Editing

Separate geometry operations from UI components.

Implement a replaceable GeometryEngine interface.

Start with Three.js-based operations.

Integrate Forma only when needed and after compatibility and licensing checks.

## 6. Development Rules

- Use modular architecture.
- Keep TypeScript types explicit.
- Avoid unnecessary dependencies.
- Do not put all logic inside App.tsx.
- Never expose API keys in frontend code.
- Preserve original model data whenever possible.
- Handle errors and invalid operations gracefully.
- Test every major feature before moving to the next phase.
- Do not implement future features prematurely.

## 7. Development Workflow

Before modifying code:
1. Inspect the existing project structure.
2. Understand the current implementation.
3. Identify the files that need modification.

After implementation:
1. Run TypeScript checks.
2. Run relevant tests.
3. Fix build errors.
4. Explain the changes.
5. Provide manual testing instructions.

## 8. MVP Priority

Priority 1: 3D Viewer and model upload.

Priority 2: Mesh selection.

Priority 3: Material editing.

Priority 4: DeepSeek API integration.

Priority 5: Geometry editing.

Priority 6: Undo/redo and GLB export.
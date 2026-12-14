# AI 3D Editor

**An AI-powered 3D Model Local Editing System**

基于 Three.js 和 DeepSeek API 的 Web 端 3D 模型 AI 局部编辑工具。

用户可以上传已有的 GLB / GLTF 模型，通过鼠标选择模型局部区域，并使用自然语言指令修改模型材质与几何形状。

---

## 1. Project Overview

### 项目简介

AI 3D Editor 旨在降低传统 3D 模型编辑的操作门槛。

传统 3D 软件通常要求用户掌握专业建模工具和复杂的参数操作。本项目通过整合 AI 自然语言理解与 3D 几何编辑技术，让用户能够直接通过文字描述完成模型局部修改。

系统采用 DeepSeek API 解析用户指令，将自然语言转换为结构化编辑命令，再由 Three.js 或几何引擎执行实际操作。

### 核心工作流程

1. Upload：上传 GLB / GLTF 模型。
2. Select：在 3D 视口中选择目标 Mesh。
3. Prompt：输入自然语言编辑需求。
4. Interpret：DeepSeek 理解指令并生成结构化 JSON。
5. Execute：编辑执行器调用对应的材质或几何操作。
6. Preview：在 Three.js 视口中实时预览修改结果。
7. Export：导出修改后的 GLB 模型。

---

## 2. Core Features

### 2.1 3D Model Viewer

基于 Three.js 构建交互式 3D 视口。

- GLB / GLTF 模型上传与加载。
- 3D 模型旋转、缩放和平移。
- 自动调整相机以适配模型尺寸。
- 基础灯光、网格地面和坐标辅助线。
- 模型层级结构展示。

### 2.2 Local Mesh Selection

支持模型局部对象选择。

- 基于 Raycasting 的鼠标点击检测。
- Mesh 识别与目标对象定位。
- 选中对象高亮显示。
- 显示当前选中对象名称。
- 支持通过层级面板选择 Mesh。

MVP 优先支持 Mesh 级别的局部选择，暂不要求任意面或顶点级别编辑。

### 2.3 AI Material Editing

通过 DeepSeek API 理解自然语言材质修改需求。

支持的基础操作：

- 修改材质颜色。
- 调整 Metalness（金属度）。
- 调整 Roughness（粗糙度）。
- 修改基础材质属性。
- 对指定 Mesh 应用修改。

示例指令：

- "Change the selected object to red."
- "Make this surface look like polished metal."
- "Change the selected material to matte black."

### 2.4 AI Geometry Editing

通过 AI 生成结构化几何编辑指令。

MVP 计划支持：

- Mesh 移动。
- Mesh 旋转。
- Mesh 缩放。
- 基础局部尺寸调整。
- 倒角等基础几何操作（视引擎能力实现）。

后续考虑支持：

- Boolean Operations。
- Extrusion。
- Advanced Mesh Editing。
- 更复杂的局部几何重构。

### 2.5 AI Command System

DeepSeek 不直接修改 3D 模型，而是负责将用户自然语言转换为可执行指令。

系统采用结构化 JSON 作为 AI 与 3D 编辑器之间的通信格式。

示例：

```json
{
  "operation": "modify_material",
  "target": {
    "meshId": "mesh_001"
  },
  "parameters": {
    "color": "#C62828",
    "metalness": 0,
    "roughness": 0.75
  },
  "explanation": "Change the selected mesh to red leather."
}
```

所有 AI 指令必须经过 Schema 校验和参数范围检查。

禁止直接执行 AI 返回的任意 JavaScript 代码。

### 2.6 Editing History & Export

- Undo / Redo。
- 编辑前后状态管理。
- GLB 模型导出。
- 导出模型重新加载验证。

---

## 3. Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| AI Coding Assistant | OpenAI Codex | Development assistance |
| Frontend | React | User interface |
| Programming Language | TypeScript | Type safety |
| Build Tool | Vite | Development and build |
| 3D Engine | Three.js | 3D rendering |
| React Integration | React Three Fiber | React-based 3D scene |
| 3D Utilities | Drei | Camera and scene utilities |
| State Management | Zustand | Editor state |
| AI Service | DeepSeek API | Natural language understanding |
| Backend | Node.js + Express | API management |
| Validation | Zod | JSON schema validation |
| Geometry Engine | Forma / Sculta | Advanced geometry operations |
| Model Format | GLB / GLTF | 3D asset import and export |

### Technology Architecture

**Frontend Layer**

React + TypeScript + React Three Fiber

Responsible for:
- UI components.
- Model uploading.
- 3D viewport.
- Mesh selection.
- Material editing.
- Command execution.
- Model export.

**AI Layer**

DeepSeek API

Responsible for:
- Natural language understanding.
- Editing intent classification.
- Parameter extraction.
- Structured JSON command generation.

**Geometry Layer**

Three.js / Optional Forma

Responsible for:
- Mesh transformations.
- Geometry modifications.
- Boolean operations.
- Geometry validation.

**Backend Layer**

Node.js + Express

Responsible for:
- DeepSeek API communication.
- API key protection.
- Request validation.
- AI command processing.

---

## 4. System Architecture

```text
                 USER
                   |
                   v
          React Frontend UI
                   |
          +--------+--------+
          |                 |
          v                 v
     3D Viewport       AI Assistant
          |                 |
          v                 v
    Three.js Scene     Backend API
          |                 |
          |                 v
          |           DeepSeek API
          |                 |
          |                 v
          |           JSON Command
          |                 |
          +--------+--------+
                   |
                   v
             Command Validator
                   |
                   v
             Command Executor
                   |
          +--------+--------+
          |                 |
          v                 v
    Material Engine    Geometry Engine
          |                 |
          v                 v
       Three.js       Three.js / Forma
          |                 |
          +--------+--------+
                   |
                   v
             Updated Model
                   |
                   v
              GLB Export
```

---

## 5. Project Structure

```text
ai-3d-editor/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ModelViewer.tsx
│   │   │   ├── ModelUploader.tsx
│   │   │   ├── SceneHierarchy.tsx
│   │   │   ├── AIChatPanel.tsx
│   │   │   ├── PropertyPanel.tsx
│   │   │   └── HistoryPanel.tsx
│   │   │
│   │   ├── three/
│   │   │   ├── SceneManager.ts
│   │   │   ├── ModelLoader.ts
│   │   │   ├── SelectionManager.ts
│   │   │   └── ModelExporter.ts
│   │   │
│   │   ├── engines/
│   │   │   ├── GeometryEngine.ts
│   │   │   ├── ThreeGeometryEngine.ts
│   │   │   └── FormaGeometryEngine.ts
│   │   │
│   │   ├── ai/
│   │   │   ├── CommandExecutor.ts
│   │   │   └── CommandSchema.ts
│   │   │
│   │   ├── store/
│   │   │   └── editorStore.ts
│   │   │
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── ai.ts
│   │   ├── services/
│   │   │   └── deepseek.ts
│   │   ├── schemas/
│   │   │   └── commandSchema.ts
│   │   └── server.ts
│   │
│   ├── .env.example
│   └── package.json
│
├── AGENTS.md
├── README.md
├── package.json
└── .gitignore
```

---

## 6. Development Roadmap

The project will be developed incrementally using an MVP-first approach.

| Phase | Development Task | Expected Result |
|---|---|---|
| 01 | Project Initialization & 3D Viewer | Functional 3D viewport |
| 02 | GLB / GLTF Upload & Mesh Selection | Upload and select model components |
| 03 | Material Editing | Modify local material properties |
| 04 | DeepSeek API Integration | Convert natural language into JSON commands |
| 05 | AI Command Execution | Execute AI-generated editing commands |
| 06 | Geometry Editing | Perform basic geometry modifications |
| 07 | Optional Geometry Engine | Evaluate and integrate Forma |
| 08 | Undo / Redo & Export | Complete editing workflow |

### MVP Priorities

**Must Have**

- GLB / GLTF upload.
- Three.js interactive viewport.
- Mesh-level selection.
- AI material editing.
- Basic geometry editing.
- DeepSeek API integration.
- JSON command validation.
- GLB export.

**Nice to Have**

- Advanced mesh selection.
- Boolean operations.
- Advanced geometry reconstruction.
- Editing history visualization.
- More complex natural language editing.

---

## 7. AI Command Design

The AI command system acts as a bridge between DeepSeek and the 3D editing engine.

Supported operation types:

| Operation | Description |
|---|---|
| `modify_material` | Modify material properties |
| `scale_mesh` | Scale selected mesh |
| `translate_mesh` | Move selected mesh |
| `rotate_mesh` | Rotate selected mesh |
| `bevel_mesh` | Apply bevel operation |
| `boolean_operation` | Perform Boolean operations |

Each operation must have its own parameter schema.

All commands must be validated before execution.

The system must also verify that:
- The target mesh exists.
- The operation is supported.
- Parameters are within allowed ranges.
- The selected object is editable.
- The operation can be safely reversed or rolled back.

---

## 8. Development Environment

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Visual Studio Code or another code editor.
- OpenAI Codex.
- DeepSeek API Key.

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd ai-3d-editor
```

Install dependencies:

```bash
npm install
```

Start the development environment:

```bash
npm run dev
```

The exact scripts will be configured during project initialization.

### Environment Variables

Create a `.env` file in the backend directory:

```env
DEEPSEEK_API_KEY=your_api_key
PORT=3001
```

Never expose API keys in frontend code or commit `.env` files to version control.

---

## 9. Development Guidelines

The project uses Codex as its primary AI coding assistant.

All development should follow these principles:

1. Read `AGENTS.md` before making code changes.
2. Implement features incrementally.
3. Keep UI, 3D logic, AI logic and geometry operations modular.
4. Use TypeScript for all application logic.
5. Validate all AI-generated commands.
6. Never execute arbitrary AI-generated code.
7. Preserve original model data whenever possible.
8. Test each feature before proceeding to the next phase.
9. Keep the application runnable throughout development.
10. Document major architectural changes.

---

## 10. MVP Acceptance Criteria

The MVP is considered complete when the following workflow works:

**Step 1 — Upload**

Upload an existing GLB / GLTF model.

**Step 2 — Select**

Select an individual Mesh in the 3D viewport.

**Step 3 — Material Editing**

Enter:

"Change the selected object to red leather."

The selected Mesh updates its material properties.

**Step 4 — Geometry Editing**

Enter:

"Scale the selected object down by 20%."

The selected Mesh undergoes the corresponding geometry or transform operation.

**Step 5 — Preview**

View the updated model in the Three.js viewport.

**Step 6 — Undo / Redo**

Restore or reapply previous editing operations.

**Step 7 — Export**

Export the modified model as GLB and verify that it can be reopened in a 3D application.

---

## 11. Future Development

Potential future improvements:

- Face-level and vertex-level selection.
- Texture and UV editing.
- AI-assisted mesh reconstruction.
- Advanced geometry operations.
- Multi-step AI editing workflows.
- Material preset library.
- Procedural modeling.
- More advanced geometry engines.

---

## 12. Project Goal

The ultimate goal is to build an accessible AI-assisted 3D editing environment that connects natural language interaction with practical 3D modeling workflows.

**From natural language instructions to editable 3D geometry.**
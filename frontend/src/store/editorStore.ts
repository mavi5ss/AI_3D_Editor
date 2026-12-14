import { create } from 'zustand'
import type { Material, Mesh, Object3D } from 'three'
import type { ModelAsset, MeshMaterials } from '../types/editor'

export type TransformMode = 'translate' | 'rotate' | 'scale'

interface EditorState {
  model: ModelAsset | null
  selectedObject: Mesh | null
  transformMode: TransformMode
  transformVersion: number
  transformDragging: boolean
  materialVersion: number
  isLoading: boolean
  error: string | null
  focusVersion: number
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setModel: (model: ModelAsset) => void
  selectObject: (object: Mesh | null) => void
  setTransformMode: (mode: TransformMode) => void
  notifyTransformChanged: () => void
  notifyMaterialChanged: () => void
  setTransformDragging: (dragging: boolean) => void
  focusModel: () => void
}

function addMaterials(target: Set<Material>, value: MeshMaterials | null) {
  if (!value) return
  if (Array.isArray(value)) value.forEach((material) => target.add(material))
  else target.add(value)
}

function disposeModel(model: ModelAsset) {
  const geometries = new Set<object>()
  const materials = new Set<Material>()
  const textures = new Set<object>()
  model.scene.traverse((object) => {
    if (!('isMesh' in object) || !object.isMesh) return
    const mesh = object as Object3D & { geometry?: { dispose: () => void }; material?: Material | Material[] }
    if (mesh.geometry) geometries.add(mesh.geometry)
    addMaterials(materials, mesh.material ?? null)
  })
  model.materialStates.forEach((state) => {
    addMaterials(materials, state.original)
    addMaterials(materials, state.edited)
  })
  geometries.forEach((geometry) => (geometry as { dispose: () => void }).dispose())
  materials.forEach((material) => {
    Object.values(material).forEach((value) => {
      if (value && typeof value === 'object' && 'isTexture' in value && value.isTexture) textures.add(value)
    })
    material.dispose()
  })
  textures.forEach((texture) => (texture as { dispose: () => void }).dispose())
}

export const useEditorStore = create<EditorState>((set, get) => ({
  model: null,
  selectedObject: null,
  transformMode: 'translate',
  transformVersion: 0,
  transformDragging: false,
  materialVersion: 0,
  isLoading: false,
  error: null,
  focusVersion: 0,
  setLoading: (isLoading) => set({ isLoading, error: null }),
  setError: (error) => set({ error, isLoading: false }),
  setModel: (model) => {
    const previous = get().model
    if (previous && previous.scene !== model.scene) disposeModel(previous)
    set({ model, selectedObject: null, isLoading: false, error: null })
  },
  selectObject: (selectedObject) => set({ selectedObject }),
  setTransformMode: (transformMode) => set({ transformMode }),
  notifyTransformChanged: () => set((state) => ({ transformVersion: state.transformVersion + 1 })),
  notifyMaterialChanged: () => set((state) => ({ materialVersion: state.materialVersion + 1 })),
  setTransformDragging: (transformDragging) => set({ transformDragging }),
  focusModel: () => set((state) => ({ focusVersion: state.focusVersion + 1 })),
}))

import { create } from 'zustand'
import type { Object3D } from 'three'
import type { ModelAsset } from '../types/editor'

interface EditorState {
  model: ModelAsset | null
  isLoading: boolean
  error: string | null
  focusVersion: number
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setModel: (model: ModelAsset) => void
  focusModel: () => void
}

function disposeModel(root: Object3D) {
  const geometries = new Set<object>()
  const materials = new Set<object>()
  const textures = new Set<object>()
  root.traverse((object) => {
    if (!('isMesh' in object) || !object.isMesh) return
    const mesh = object as Object3D & { geometry?: { dispose: () => void }; material?: object | object[] }
    if (mesh.geometry) geometries.add(mesh.geometry)
    const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
    list.forEach((material) => {
      materials.add(material)
      Object.values(material).forEach((value) => {
        if (value && typeof value === 'object' && 'isTexture' in value && value.isTexture) textures.add(value)
      })
    })
  })
  geometries.forEach((geometry) => (geometry as { dispose: () => void }).dispose())
  materials.forEach((material) => (material as { dispose: () => void }).dispose())
  textures.forEach((texture) => (texture as { dispose: () => void }).dispose())
}

export const useEditorStore = create<EditorState>((set, get) => ({
  model: null,
  isLoading: false,
  error: null,
  focusVersion: 0,
  setLoading: (isLoading) => set({ isLoading, error: null }),
  setError: (error) => set({ error, isLoading: false }),
  setModel: (model) => {
    const previous = get().model
    if (previous && previous.scene !== model.scene) disposeModel(previous.scene)
    set({ model, isLoading: false, error: null })
  },
  focusModel: () => set((state) => ({ focusVersion: state.focusVersion + 1 })),
}))

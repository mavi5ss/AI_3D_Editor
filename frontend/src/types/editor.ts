import type { Material, Mesh, Object3D } from 'three'

export type MeshMaterials = Material | Material[]

export interface MeshMaterialState {
  original: MeshMaterials
  edited: MeshMaterials | null
}

export interface ModelAsset {
  scene: Object3D
  name: string
  meshes: Array<{ id: string; name: string; type: string; depth: number; object: Mesh }>
  hierarchy: SceneNode
  materialStates: Map<string, MeshMaterialState>
}

export interface SceneNode {
  id: string
  name: string
  type: string
  isMesh: boolean
  children: SceneNode[]
}

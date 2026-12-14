import type { Object3D } from 'three'

export interface ModelAsset {
  scene: Object3D
  name: string
  meshes: Array<{ id: string; name: string; type: string; depth: number }>
}

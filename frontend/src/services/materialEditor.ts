import { SRGBColorSpace, type Color, type Material, type Mesh } from 'three'
import type { MeshMaterials, ModelAsset } from '../types/editor'

export type MaterialProperty = 'color' | 'metalness' | 'roughness' | 'opacity'

function asMaterialArray(materials: MeshMaterials): Material[] {
  return Array.isArray(materials) ? materials : [materials]
}

export function getMaterialsForMesh(model: ModelAsset, mesh: Mesh): Material[] {
  const state = model.materialStates.get(mesh.uuid)
  return asMaterialArray(state?.edited ?? state?.original ?? mesh.material)
}

export function editMaterialProperty(
  model: ModelAsset,
  mesh: Mesh,
  slotIndex: number,
  property: MaterialProperty,
  value: string | number,
): void {
  const state = model.materialStates.get(mesh.uuid)
  if (!state) throw new Error('Original material data for this Mesh is unavailable.')

  const originalMaterials = asMaterialArray(state.original)
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= originalMaterials.length) {
    throw new Error('The selected material slot is unavailable.')
  }

  if (!state.edited) {
    state.edited = Array.isArray(state.original)
      ? state.original.map((material) => material.clone())
      : state.original.clone()
  }

  const editedMaterials = asMaterialArray(state.edited)
  const material = editedMaterials[slotIndex]
  const originalMaterial = originalMaterials[slotIndex]
  if (!material || !originalMaterial) throw new Error('The selected material slot is unavailable.')

  if (property === 'color') {
    const colorMaterial = material as Material & { color?: Color }
    if (!colorMaterial.color?.isColor || typeof value !== 'string') {
      throw new Error('This material does not support Base Color editing.')
    }
    colorMaterial.color.setStyle(value, SRGBColorSpace)
    mesh.material = state.edited
    return
  }

  if (property === 'metalness' || property === 'roughness') {
    if (!(property in material) || typeof (material as Material & Record<MaterialProperty, unknown>)[property] !== 'number') {
      throw new Error(`This material does not support ${property} editing.`)
    }
    const pbrMaterial = material as Material & { metalness?: number; roughness?: number }
    if (property === 'metalness') pbrMaterial.metalness = Math.max(0, Math.min(1, Number(value)))
    else pbrMaterial.roughness = Math.max(0, Math.min(1, Number(value)))
    mesh.material = state.edited
    return
  }

  const opacity = Math.max(0, Math.min(1, Number(value)))
  material.opacity = opacity
  const shouldBeTransparent = originalMaterial.transparent || opacity < 1
  const shouldWriteDepth = shouldBeTransparent && !originalMaterial.transparent
    ? false
    : originalMaterial.depthWrite
  if (material.transparent !== shouldBeTransparent || material.depthWrite !== shouldWriteDepth) {
    material.transparent = shouldBeTransparent
    material.depthWrite = shouldWriteDepth
    material.needsUpdate = true
  }
  mesh.material = state.edited
}

export function resetMeshMaterial(model: ModelAsset, mesh: Mesh): boolean {
  const state = model.materialStates.get(mesh.uuid)
  if (!state || !state.edited) return false

  const editedMaterials = asMaterialArray(state.edited)
  mesh.material = state.original
  state.edited = null
  editedMaterials.forEach((material) => material.dispose())
  return true
}

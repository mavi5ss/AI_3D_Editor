import { Color, type Material, type Mesh } from 'three'

type HighlightableMaterial = Material & {
  color?: Color
  emissive?: Color
  emissiveIntensity?: number
}

function createHighlightMaterial(material: Material): Material {
  const highlighted = material.clone() as HighlightableMaterial
  if (highlighted.emissive) {
    highlighted.emissive.set('#68ffb3')
    highlighted.emissiveIntensity = Math.max(highlighted.emissiveIntensity ?? 0, 0.8)
  } else if (highlighted.color) {
    highlighted.color.lerp(new Color('#68ffb3'), 0.62)
  }
  return highlighted
}

export function applySelectionHighlight(mesh: Mesh): () => void {
  const originalMaterial = mesh.material
  const originalMaterials = Array.isArray(originalMaterial) ? originalMaterial : [originalMaterial]
  const highlightedMaterials = originalMaterials.map(createHighlightMaterial)
  const highlightedMaterial = Array.isArray(originalMaterial) ? highlightedMaterials : highlightedMaterials[0]

  mesh.material = highlightedMaterial

  return () => {
    if (mesh.material === highlightedMaterial) mesh.material = originalMaterial
    highlightedMaterials.forEach((material) => material.dispose())
  }
}

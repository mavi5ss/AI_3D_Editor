import { LoadingManager, type Mesh, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { MeshMaterialState, ModelAsset, SceneNode } from '../types/editor'

const MAX_MODEL_SIZE = 100 * 1024 * 1024

function createHierarchyNode(object: Object3D, meshNames: Map<string, string>): SceneNode {
  const isMesh = Boolean('isMesh' in object && object.isMesh)
  return {
    id: object.uuid,
    name: object.name || (isMesh ? meshNames.get(object.uuid) : object.type) || object.type,
    type: object.type,
    isMesh,
    children: object.children.map((child) => createHierarchyNode(child, meshNames)),
  }
}

function collectMeshes(root: Object3D): ModelAsset['meshes'] {
  const meshes: ModelAsset['meshes'] = []
  root.traverse((object) => {
    if (!('isMesh' in object) || !object.isMesh) return
    let depth = 0
    let parent = object.parent
    while (parent) {
      depth += 1
      parent = parent.parent
    }
    meshes.push({
      id: object.uuid,
      name: object.name || `Mesh ${meshes.length + 1}`,
      type: object.type,
      depth,
      object: object as Mesh,
    })
  })
  return meshes
}

function normalizeResourcePath(path: string): string {
  return decodeURIComponent(path.split(/[?#]/, 1)[0])
    .replaceAll('\\', '/')
    .replace(/^\.\//, '')
    .toLowerCase()
}

export async function loadModel(files: File[]): Promise<ModelAsset> {
  const modelFile = files.find((file) => /\.(glb|gltf)$/i.test(file.name))
  if (!modelFile) throw new Error('Choose a .glb or .gltf model file.')
  if (modelFile.size > MAX_MODEL_SIZE) throw new Error('The model file exceeds the 100 MB limit.')

  const resourceUrls: string[] = []
  const resourceMap = new Map<string, string>()
  const resourceErrors: string[] = []

  try {
    for (const resource of files) {
      if (resource === modelFile) continue
      const resourceUrl = URL.createObjectURL(resource)
      resourceUrls.push(resourceUrl)
      const paths = [resource.name, (resource as File & { webkitRelativePath?: string }).webkitRelativePath]
      for (const path of paths) {
        if (!path) continue
        const normalized = normalizeResourcePath(path)
        resourceMap.set(normalized, resourceUrl)
        resourceMap.set(normalized.split('/').pop() ?? normalized, resourceUrl)
      }
    }

    const manager = new LoadingManager(undefined, undefined, (url) => resourceErrors.push(url))
    manager.setURLModifier((url) => {
      const normalized = normalizeResourcePath(url)
      const basename = normalized.split('/').pop() ?? normalized
      return resourceMap.get(normalized) ?? resourceMap.get(basename) ?? url
    })

    const loader = new GLTFLoader(manager)
    const gltf = await loader.parseAsync(await modelFile.arrayBuffer(), '')
    const meshes = collectMeshes(gltf.scene)
    if (meshes.length === 0) throw new Error('This model does not contain any meshes.')

    return {
      scene: gltf.scene,
      name: modelFile.name,
      meshes,
      hierarchy: createHierarchyNode(gltf.scene, new Map(meshes.map((mesh) => [mesh.id, mesh.name]))),
      materialStates: new Map<string, MeshMaterialState>(meshes.map((mesh) => [mesh.id, {
        original: mesh.object.material,
        edited: null,
      }])),
    }
  } catch (error) {
    if (resourceErrors.length > 0) {
      throw new Error('A GLTF resource could not be loaded. Select the .gltf file together with its referenced textures and .bin files.')
    }
    if (error instanceof Error) throw error
    throw new Error('Unable to load this model.')
  } finally {
    resourceUrls.forEach((url) => URL.revokeObjectURL(url))
  }
}

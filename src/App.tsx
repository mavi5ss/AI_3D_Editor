import { useRef } from 'react'
import { AlertCircle, Box, Check, ChevronDown, CircleHelp, FileUp, Focus, LoaderCircle, MoreHorizontal, RotateCcw, RotateCw, Upload } from 'lucide-react'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { LoadingManager, type Object3D } from 'three'
import { AIAssistant } from './components/AIAssistant'
import { SceneHierarchy } from './components/SceneHierarchy'
import { Viewport } from './components/Viewport'
import { useEditorStore } from './store/editorStore'
import type { ModelAsset } from './types/editor'

function getMeshes(root: Object3D): ModelAsset['meshes'] {
  const meshes: ModelAsset['meshes'] = []
  root.traverse((object) => {
    if ('isMesh' in object && object.isMesh) {
      meshes.push({ id: object.uuid, name: object.name || `Mesh ${meshes.length + 1}`, type: object.type, depth: 0 })
    }
  })
  return meshes
}

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null)
  const model = useEditorStore((state) => state.model)
  const isLoading = useEditorStore((state) => state.isLoading)
  const error = useEditorStore((state) => state.error)
  const setLoading = useEditorStore((state) => state.setLoading)
  const setError = useEditorStore((state) => state.setError)
  const setModel = useEditorStore((state) => state.setModel)
  const focusModel = useEditorStore((state) => state.focusModel)

  async function handleUpload(fileList?: FileList | null) {
    const files = Array.from(fileList ?? [])
    const file = files.find((candidate) => /\.(glb|gltf)$/i.test(candidate.name))
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (extension !== 'glb' && extension !== 'gltf') {
      setError('Choose a .glb or .gltf model file.')
      return
    }
    setLoading(true)
    const resourceUrls: string[] = []
    try {
      const data = await file.arrayBuffer()
      const resourceManager = new LoadingManager()
      const resources = new Map<string, string>()
      for (const resource of files) {
        if (resource === file) continue
        const url = URL.createObjectURL(resource)
        resourceUrls.push(url)
        resources.set(resource.name.toLowerCase(), url)
      }
      resourceManager.setURLModifier((url) => {
        const filename = decodeURIComponent(url.split(/[?#]/, 1)[0].split(/[\\/]/).pop() ?? '').toLowerCase()
        return resources.get(filename) ?? url
      })
      const loader = new GLTFLoader(resourceManager)
      const gltf = await loader.parseAsync(data, '')
      const meshes = getMeshes(gltf.scene)
      if (!meshes.length) throw new Error('This model does not contain any meshes.')
      setModel({ scene: gltf.scene, name: file.name, meshes })
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Unable to load this model.'
      setError(message.includes('fetch') ? 'This GLTF references external files. Try a self-contained GLB, or embed its resources first.' : message)
    } finally {
      resourceUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Box size={18} strokeWidth={2.2} /></div><span>forma</span><span className="brand-divider" /><span className="brand-product">AI 3D EDITOR</span></div>
        <div className="project-title"><span className="status-dot" />Untitled project<ChevronDown size={13} /></div>
        <div className="top-actions"><button className="icon-button" type="button" title="Help"><CircleHelp size={17} /></button><button className="icon-button" type="button" title="More options"><MoreHorizontal size={19} /></button><button className="share-button" type="button" disabled><Check size={15} />Saved</button></div>
      </header>
      <div className="workspace">
        <SceneHierarchy />
        <section className="center-column">
          <div className="viewport-toolbar">
            <div className="viewport-title"><span className="eyebrow">VIEWPORT</span><span className="toolbar-divider" /><span className="model-label">{model?.name ?? 'No model loaded'}</span></div>
            <div className="viewport-actions"><button className="tool-button" type="button" title="Reset view" onClick={focusModel}><Focus size={15} /><span>Focus</span></button><span className="toolbar-divider" /><button className="tool-button subtle" type="button" title="Undo" disabled><RotateCcw size={15} /></button><button className="tool-button subtle" type="button" title="Redo" disabled><RotateCw size={15} /></button><button className="tool-button subtle" type="button" title="Viewport options"><MoreHorizontal size={17} /></button></div>
          </div>
          <div className="viewport-wrap">
            <Viewport />
            {!model && !isLoading && <div className="empty-state"><div className="empty-icon"><Upload size={21} /></div><div className="empty-title">A blank canvas awaits.</div><p>Bring a 3D model into your workspace to begin.</p><button className="primary-button" type="button" onClick={() => inputRef.current?.click()}><FileUp size={16} />Import a model</button><span className="file-types">GLB OR GLTF · MAX 100 MB</span></div>}
            {isLoading && <div className="loading-state"><LoaderCircle size={22} className="spin" /><span>Loading model…</span></div>}
            {error && <div className="error-banner"><AlertCircle size={16} /><span>{error}</span><button type="button" onClick={() => setError(null)}>Dismiss</button></div>}
            <div className="viewport-hint">DRAG TO ORBIT <span>·</span> SCROLL TO ZOOM <span>·</span> RIGHT-DRAG TO PAN</div>
          </div>
          <div className="bottom-bar"><div><span className="live-dot" />READY</div><div className="bottom-center">PERSPECTIVE <span>·</span> WORLD</div><button type="button" className="bottom-upload" onClick={() => inputRef.current?.click()}><Upload size={14} />Import model</button></div>
        </section>
        <AIAssistant />
      </div>
      <input ref={inputRef} className="visually-hidden" type="file" multiple accept=".glb,.gltf,model/gltf-binary,model/gltf+json,application/octet-stream,image/*" onChange={(event) => { void handleUpload(event.target.files); event.currentTarget.value = '' }} />
    </main>
  )
}

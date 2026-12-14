import { useEffect, useRef } from 'react'
import { AlertCircle, Box, Check, ChevronDown, CircleHelp, FileUp, Focus, LoaderCircle, MoreHorizontal, Move, RotateCcw, RotateCw, Scale, Upload } from 'lucide-react'
import { AIAssistant } from './components/AIAssistant'
import { ModelUploader } from './components/ModelUploader'
import { SceneHierarchy } from './components/SceneHierarchy'
import { Viewport } from './components/Viewport'
import { loadModel } from './services/modelLoader'
import { useEditorStore } from './store/editorStore'

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null)
  const model = useEditorStore((state) => state.model)
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const isLoading = useEditorStore((state) => state.isLoading)
  const error = useEditorStore((state) => state.error)
  const setLoading = useEditorStore((state) => state.setLoading)
  const setError = useEditorStore((state) => state.setError)
  const setModel = useEditorStore((state) => state.setModel)
  const focusModel = useEditorStore((state) => state.focusModel)
  const transformMode = useEditorStore((state) => state.transformMode)
  const setTransformMode = useEditorStore((state) => state.setTransformMode)

  useEffect(() => {
    function handleTransformShortcut(event: KeyboardEvent) {
      if (!selectedObject || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"]'))) return

      const modes = { w: 'translate', e: 'rotate', r: 'scale' } as const
      const mode = modes[event.key.toLowerCase() as keyof typeof modes]
      if (!mode) return
      event.preventDefault()
      setTransformMode(mode)
    }

    window.addEventListener('keydown', handleTransformShortcut)
    return () => window.removeEventListener('keydown', handleTransformShortcut)
  }, [selectedObject, setTransformMode])

  async function handleUpload(files: File[]) {
    if (files.length === 0) return
    setLoading(true)
    try {
      setModel(await loadModel(files))
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Unable to load this model.'
      setError(message)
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
            <div className="viewport-actions">
              <div className="transform-toolbar" role="toolbar" aria-label="Transform tools">
                <button className={`tool-button${transformMode === 'translate' ? ' active' : ''}`} type="button" aria-pressed={transformMode === 'translate'} title="Move (W)" onClick={() => setTransformMode('translate')}><Move size={14} /><span>Move</span></button>
                <button className={`tool-button${transformMode === 'rotate' ? ' active' : ''}`} type="button" aria-pressed={transformMode === 'rotate'} title="Rotate (E)" onClick={() => setTransformMode('rotate')}><RotateCw size={14} /><span>Rotate</span></button>
                <button className={`tool-button${transformMode === 'scale' ? ' active' : ''}`} type="button" aria-pressed={transformMode === 'scale'} title="Scale (R)" onClick={() => setTransformMode('scale')}><Scale size={14} /><span>Scale</span></button>
              </div>
              <span className="toolbar-divider" />
              <button className="tool-button" type="button" title="Reset view" onClick={focusModel}><Focus size={15} /><span>Focus</span></button>
              <button className="tool-button subtle" type="button" title="Undo" disabled><RotateCcw size={15} /></button>
              <button className="tool-button subtle" type="button" title="Redo" disabled><RotateCw size={15} /></button>
              <button className="tool-button subtle" type="button" title="Viewport options"><MoreHorizontal size={17} /></button>
            </div>
          </div>
          <ModelUploader isLoading={isLoading} onFiles={(files) => void handleUpload(files)}>
            <div className="viewport-wrap">
              <Viewport />
              {!model && !isLoading && <div className="empty-state"><div className="empty-icon"><Upload size={21} /></div><div className="empty-title">A blank canvas awaits.</div><p>Bring a 3D model into your workspace to begin.</p><button className="primary-button" type="button" onClick={() => inputRef.current?.click()}><FileUp size={16} />Import a model</button><span className="file-types">GLB OR GLTF · MAX 100 MB</span></div>}
              {isLoading && <div className="loading-state"><LoaderCircle size={22} className="spin" /><span>Loading model…</span></div>}
              {error && <div className="error-banner"><AlertCircle size={16} /><span>{error}</span><button type="button" onClick={() => setError(null)}>Dismiss</button></div>}
              <div className="viewport-hint">DRAG TO ORBIT <span>·</span> SCROLL TO ZOOM <span>·</span> RIGHT-DRAG TO PAN</div>
            </div>
          </ModelUploader>
          <div className="bottom-bar"><div><span className="live-dot" />READY</div><div className="bottom-center">PERSPECTIVE <span>·</span> WORLD</div><button type="button" className="bottom-upload" onClick={() => inputRef.current?.click()}><Upload size={14} />Import model</button></div>
        </section>
        <AIAssistant />
      </div>
      <input ref={inputRef} className="visually-hidden" type="file" multiple accept=".glb,.gltf,model/gltf-binary,model/gltf+json,application/octet-stream,image/*" onChange={(event) => { void handleUpload(Array.from(event.currentTarget.files ?? [])); event.currentTarget.value = '' }} />
    </main>
  )
}
